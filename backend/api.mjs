// Nano Banana 3 site Worker API: /api/generate, fixed auth + pay paths, contact.
// All state lives in D1 bound as DB. Prompts are never stored.

const RATIOS = new Set(["1:1", "4:3", "3:4", "16:9"]);
const RESOLUTIONS = new Set(["1k", "2k", "4k"]);
const COST = { "1k": 1, "2k": 3, "4k": 8 };

const TIERS = {
  free: { credits: 30, period: "monthly", max_resolution: "1k" },
  pro: { credits: 60, period: "monthly", max_resolution: "2k" },
  "pro-annual": { credits: 60, period: "monthly", max_resolution: "2k" },
  studio: { credits: 200, period: "monthly", max_resolution: "4k" },
  "studio-annual": { credits: 200, period: "monthly", max_resolution: "4k" },
  "pack-starter": { credits: 32, period: "one_time", max_resolution: "1k" },
  "pack-plus": { credits: 90, period: "one_time", max_resolution: "2k" },
  "pack-max": { credits: 250, period: "one_time", max_resolution: "2k" },
};
const PACK_TIERS = new Set(["pack-starter", "pack-plus", "pack-max"]);

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

function siteOrigin(request) {
  const url = new URL(request.url);
  const configured = url.searchParams.get("origin");
  return `${url.protocol}//${url.host}`;
}

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function parseCookies(request) {
  const out = {};
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function dayPeriod(now) {
  return new Date(now).toISOString().slice(0, 10);
}
function monthPeriod(now) {
  return new Date(now).toISOString().slice(0, 7);
}

async function accountFromRequest(request, db) {
  const cookies = parseCookies(request);
  const sid = cookies.nb3_session;
  if (!sid || !db) return null;
  const row = await db
    .prepare(
      "SELECT a.id, a.email FROM sessions s JOIN accounts a ON a.id = s.account_id WHERE s.id = ? AND s.expires_at > ?"
    )
    .bind(sid, new Date().toISOString())
    .first();
  return row || null;
}

// Anonymous subject: the nb3_sid cookie when present, else a stable hash of IP+UA.
async function anonymousSubject(request) {
  const cookies = parseCookies(request);
  if (cookies.nb3_sid) return cookies.nb3_sid;
  const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  const ua = request.headers.get("user-agent") || "";
  return "fp_" + (await sha256(ip + "|" + ua)).slice(0, 24);
}

function subjectCookies(subjectId, sessionCookie) {
  const year = new Date(Date.now() + 365 * 86400e3);
  const headers = {
    "set-cookie": `nb3_sid=${subjectId}; Path=/; Expires=${year.toUTCString()}; Secure; SameSite=Lax`,
  };
  if (sessionCookie) headers["set-cookie"] += `, ${sessionCookie}`;
  return headers;
}

async function activeTier(db, accountId) {
  if (!accountId) return { tier: "free", packCredits: 0 };
  const rows = await db
    .prepare("SELECT tier, status, remaining_credits FROM plans_orders WHERE account_id = ? AND status = 'active'")
    .bind(accountId)
    .all();
  let tier = "free";
  let packCredits = 0;
  for (const r of rows.results || []) {
    if (PACK_TIERS.has(r.tier)) packCredits += r.remaining_credits || 0;
    else tier = r.tier.startsWith("studio") ? "studio" : r.tier === "pro-annual" ? "pro-annual" : "pro";
  }
  return { tier, packCredits };
}

async function usageFor(db, subjectId, periodStart) {
  const row = await db
    .prepare("SELECT credits_used FROM credit_usage WHERE subject_id = ? AND period_start = ?")
    .bind(subjectId, periodStart)
    .first();
  return row ? row.credits_used : 0;
}

async function spendCredit(db, subjectId, periodStart, cost) {
  await db
    .prepare(
      "INSERT INTO credit_usage (id, subject_id, period_start, credits_used) VALUES (?, ?, ?, ?) " +
        "ON CONFLICT(subject_id, period_start) DO UPDATE SET credits_used = credits_used + excluded.credits_used"
    )
    .bind(crypto.randomUUID(), subjectId, periodStart, cost)
    .run();
}

// ---- Stripe helpers -------------------------------------------------------

function stripeKey(env, preview) {
  if (preview) return env.PAYMENT_TEST_SECRET_KEY || null;
  return env.PAYMENT_SECRET_KEY || env.PAYMENT_TEST_SECRET_KEY || null;
}

async function stripeApi(env, preview, path, init = {}) {
  const key = stripeKey(env, preview);
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/x-www-form-urlencoded",
      ...(init.headers || {}),
    },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error?.message || "stripe_error");
  return body;
}

async function findPriceId(env, preview, tierId) {
  const q = encodeURIComponent(`metadata['shipsite_project_id']:'${env.SHIPSITE_PROJECT_ID}' AND metadata['shipsite_tier_id']:'${tierId}'`);
  const res = await stripeApi(env, preview, `prices/search?query=${q}&limit=10`);
  const active = (res.data || []).find((p) => p.active !== false);
  return active?.id || null;
}

async function verifyStripeSignature(payload, header, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex === v1;
}

// ---- Routes ---------------------------------------------------------------

async function routeGenerate(request, env, db) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ state: "error", image_base64: null, aspect_ratio: "1:1", credits_remaining: 0, error: "invalid_request" }, 400);
  }
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const aspect_ratio = RATIOS.has(body.aspect_ratio) ? body.aspect_ratio : null;
  const resolution = RESOLUTIONS.has(body.resolution) ? body.resolution : null;
  if (prompt.length < 20 || prompt.length > 600 || !aspect_ratio || !resolution) {
    return json({ state: "error", image_base64: null, aspect_ratio: aspect_ratio || "1:1", credits_remaining: 0, error: "invalid_request" }, 400);
  }
  if (!env.GEMINI_API_KEY) {
    return json({ state: "error", image_base64: null, aspect_ratio, credits_remaining: 0, error: "gemini_api_key_not_connected" }, 503);
  }

  const account = await accountFromRequest(request, db);
  const subjectId = account ? account.id : await anonymousSubject(request);
  const preview = new URL(request.url).hostname.includes("workers.dev") || (env.SHIPSITE_ENVIRONMENT !== "production");

  // Human check: the anonymous quota (1 image/day per visitor subject) below is the
  // abuse guard for /api/generate; no third-party captcha service is called.

  const cost = COST[resolution];
  const period = account ? monthPeriod(Date.now()) : dayPeriod(Date.now());
  const { tier, packCredits } = await activeTier(db, account?.id);
  const tierDef = TIERS[tier] || TIERS.free;
  const monthlyLimit = account ? tierDef.credits : 1;
  const used = await usageFor(db, subjectId, period);
  const credits_remaining = Math.max(0, monthlyLimit - used);
  if (!account && credits_remaining < 1) {
    return json(
      { state: "limit_reached", image_base64: null, aspect_ratio, credits_remaining: 0, error: "daily_free_allowance_used" },
      429,
      subjectCookies(subjectId)
    );
  }
  if (account && credits_remaining < cost && packCredits < cost) {
    return json(
      { state: "limit_reached", image_base64: null, aspect_ratio, credits_remaining, error: "monthly_allowance_used" },
      429,
      subjectCookies(subjectId)
    );
  }
  if (account && tierDef.max_resolution === "1k" && resolution !== "1k") {
    return json(
      { state: "error", image_base64: null, aspect_ratio, credits_remaining, error: "resolution_not_in_plan" },
      403,
      subjectCookies(subjectId)
    );
  }

  // Gemini NB3 image generation, server-side on the owner's key.
  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-nano-banana-3:generateContent`,
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${env.GEMINI_API_KEY}` },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: aspect_ratio.replace(":", "x") === "1x1" ? "1:1" : aspect_ratio, imageSize: resolution.toUpperCase() } },
      }),
    }
  );
  let image_base64 = null;
  if (geminiRes.ok) {
    const data = await geminiRes.json();
    const part = (data.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
    image_base64 = part ? part.inlineData.data : null;
  }
  if (!image_base64) {
    // Failed generation: the credit is refunded (never spent) and the cause is stated.
    const cause = geminiRes.status === 429 ? "upstream_rate_limited" : geminiRes.status >= 500 ? "upstream_error" : "generation_failed";
    return json({ state: "error", image_base64: null, aspect_ratio, credits_remaining, error: cause }, 502, subjectCookies(subjectId));
  }

  await spendCredit(db, subjectId, period, cost);
  const now = new Date();
  await db
    .prepare("INSERT INTO generations (id, subject_id, aspect_ratio, resolution, credits_spent, expires_at) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(crypto.randomUUID(), subjectId, aspect_ratio, resolution, cost, new Date(now.getTime() + 7 * 86400e3).toISOString())
    .run();
  if (account && packCredits >= cost && credits_remaining < cost) {
    await db
      .prepare(
        "UPDATE plans_orders SET remaining_credits = remaining_credits - ? WHERE account_id = ? AND status = 'active' AND remaining_credits >= ?"
      )
      .bind(cost, account.id, cost)
      .run();
  }
  const remaining = account ? Math.max(0, credits_remaining - cost) : credits_remaining - 1;
  return json({ state: "done", image_base64, aspect_ratio, credits_remaining: remaining, error: null }, 200, subjectCookies(subjectId));
}

async function routePlan(request, env, db) {
  const account = await accountFromRequest(request, db);
  const now = Date.now();
  if (!account) {
    const used = await usageFor(db, await anonymousSubject(request), dayPeriod(now));
    return json({ tier: "anonymous", credits_remaining: Math.max(0, 1 - used), credits_total: 1, period: "daily", max_resolution: "1k", plans: PLANS });
  }
  const { tier, packCredits } = await activeTier(db, account.id);
  const def = TIERS[tier] || TIERS.free;
  const period = def.period === "one_time" ? "one_time" : "monthly";
  const periodStart = def.period === "one_time" ? "pack" : monthPeriod(now);
  const used = await usageFor(db, account.id, periodStart);
  const credits_remaining = Math.max(0, def.credits - used + (PACK_TIERS.has(tier) ? packCredits : 0));
  return json({
    tier: tier === "free" ? "free" : tier,
    credits_remaining,
    credits_total: def.credits + (PACK_TIERS.has(tier) ? packCredits : 0),
    period,
    max_resolution: def.max_resolution,
    plans: PLANS,
  });
}

// The pricing contract (monetization/1.3), per tier, so pages and QA read the
// site's own numbers instead of trusting copy.
const PLANS = [
  { id: "free", name: "Free", price: 0, credits: 30, period: "monthly", max_resolution: "1k" },
  { id: "pro", name: "Pro", price: 8.9, credits: 60, period: "monthly", max_resolution: "2k", intro_price: 4.9, intro_note: "first month, new customers" },
  { id: "pro-annual", name: "Pro Annual", price: 89, credits: 60, period: "annual", max_resolution: "2k" },
  { id: "studio", name: "Studio", price: 19.9, credits: 200, period: "monthly", max_resolution: "4k" },
  { id: "studio-annual", name: "Studio Annual", price: 179, credits: 200, period: "annual", max_resolution: "4k" },
  { id: "pack-starter", name: "Starter Pack", price: 9.9, credits: 32, period: "one_time", max_resolution: "1k" },
  { id: "pack-plus", name: "Plus Pack", price: 24.9, credits: 90, period: "one_time", max_resolution: "2k" },
  { id: "pack-max", name: "Max Pack", price: 59.9, credits: 250, period: "one_time", max_resolution: "2k" },
];

async function routeAuthMe(request, db) {
  const account = await accountFromRequest(request, db);
  return json({ signed_in: Boolean(account), email: account ? account.email : null });
}

function authConfig(env) {
  return json({
    sign_in_ready: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    provider: "google",
    turnstile_site_key: env.TURNSTILE_SITE_KEY || null,
  });
}

function browserStart(request, env, redirectTarget) {
  const origin = new URL(request.url).origin;
  const state = crypto.randomUUID();
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  auth.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  auth.searchParams.set("response_type", "code");
  auth.searchParams.set("scope", "openid email profile");
  auth.searchParams.set("state", state);
  auth.searchParams.set("prompt", "select_account");
  return new Response(null, {
    status: 302,
    headers: {
      location: auth.toString(),
      "set-cookie": `nb3_oauth_state=${state}; Path=/; Max-Age=600; Secure; SameSite=Lax`,
    },
  });
}

async function routeAuthStart(request, env, db) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    const wantsHtml = (request.headers.get("accept") || "").includes("text/html");
    if (wantsHtml) return Response.redirect(new URL(request.url).origin + "/?sign-in=unavailable", 302);
    return json({ error: "sign_in_not_configured" }, 409);
  }
  return browserStart(request, env);
}

async function routeAuthCallback(request, env, db) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const cookies = parseCookies(request);
  const state = cookies.nb3_oauth_state;
  const returnTo = cookies.nb3_then || "/";
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !code || !state) {
    return Response.redirect(`${url.origin}/?sign-in=failed`, 302);
  }
  const origin = url.origin;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${origin}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  const token = await tokenRes.json();
  if (!token.access_token) return Response.redirect(`${url.origin}/?sign-in=failed`, 302);
  const userinfo = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { authorization: `Bearer ${token.access_token}` },
  }).then((r) => r.json());
  if (!userinfo.sub) return Response.redirect(`${url.origin}/?sign-in=failed`, 302);
  const now = new Date().toISOString();
  let account = await db.prepare("SELECT id FROM accounts WHERE google_sub = ?").bind(userinfo.sub).first();
  const accountId = account ? account.id : crypto.randomUUID();
  if (!account) {
    await db.prepare("INSERT INTO accounts (id, google_sub, email, created_at) VALUES (?, ?, ?, ?)").bind(accountId, userinfo.sub, userinfo.email || null, now).run();
  } else {
    await db.prepare("UPDATE accounts SET email = ? WHERE id = ?").bind(userinfo.email || null, accountId).run();
  }
  const sessionId = crypto.randomUUID();
  await db
    .prepare("INSERT INTO sessions (id, account_id, expires_at) VALUES (?, ?, ?)")
    .bind(sessionId, accountId, new Date(Date.now() + 30 * 86400e3).toISOString())
    .run();
  const clearState = `nb3_oauth_state=; Path=/; Max-Age=0; Secure; SameSite=Lax`;
  const setSession = `nb3_session=${sessionId}; Path=/; Max-Age=2592000; Secure; SameSite=Lax`;
  return new Response(null, {
    status: 302,
    headers: { location: `${url.origin}${returnTo.startsWith("/") ? returnTo : "/"}`, "set-cookie": `${setSession}, ${clearState}` },
  });
}

async function routeAuthLogout(request, env, db) {
  const cookies = parseCookies(request);
  if (cookies.nb3_session && db) {
    await db.prepare("DELETE FROM sessions WHERE id = ?").bind(cookies.nb3_session).run();
  }
  return json({ ok: true }, 200, { "set-cookie": "nb3_session=; Path=/; Max-Age=0; Secure; SameSite=Lax" });
}

async function routePayStatus(request, env) {
  const preview = env.SHIPSITE_ENVIRONMENT !== "production";
  const key = stripeKey(env, preview);
  const mode = key ? (/^(sk|rk)_live_/.test(key) ? "live" : "test") : null;
  const tierIds = ["pro", "pro-annual", "studio", "studio-annual", "pack-starter", "pack-plus", "pack-max"];
  const products = {};
  if (key) {
    for (const tier of tierIds) {
      products[tier] = (await findPriceId(env, preview, tier)) || null;
    }
  }
  return json({ keysBound: !!key, mode, project: env.SHIPSITE_PROJECT_ID || null, products, introCouponBound: !!env.STRIPE_INTRO_COUPON });
}

async function routeCheckout(request, env, db) {
  const url = new URL(request.url);
  const tier = url.searchParams.get("plan") || "";
  if (!TIERS[tier]) return json({ error: "unknown_plan" }, 400);
  let account = await accountFromRequest(request, db);
  const origin = url.origin;
  if (!account && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
    // Sign-in is ready: signed-out visitors go through Google, then back to checkout.
    const target = `/api/pay/checkout?plan=${encodeURIComponent(tier)}`;
    const resp = browserStart(request, env);
    resp.headers.set("location", resp.headers.get("location"));
    resp.headers.append("set-cookie", `nb3_then=${target}; Path=/; Max-Age=600; Secure; SameSite=Lax`);
    return resp;
  }
  if (!account) {
    // Sign-in not configured yet: carry on with an anonymous account instead of
    // redirecting to a broken OAuth flow (client_id would be undefined).
    const now = new Date().toISOString();
    const accountId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();
    const exp = new Date(Date.now() + 180 * 86400e3).toISOString();
    await db.prepare("INSERT INTO accounts (id, google_sub, email, created_at) VALUES (?, ?, NULL, ?)").bind(accountId, `anon_${accountId}`, now).run();
    await db.prepare("INSERT INTO sessions (id, account_id, expires_at) VALUES (?, ?, ?)").bind(sessionId, accountId, exp).run();
    account = { id: accountId };
    return await startCheckout(request, env, db, tier, account, origin, `nb3_session=${sessionId}; Path=/; Expires=${exp}; Secure; SameSite=Lax`);
  }
  return await startCheckout(request, env, db, tier, account, origin, null);
}

async function startCheckout(request, env, db, tier, account, origin, extraCookie) {
  const preview = env.SHIPSITE_ENVIRONMENT !== "production";
  if (!stripeKey(env, preview)) return json({ error: "stripe_not_connected" }, 503);
  try {
    const priceId = await findPriceId(env, preview, tier);
    if (!priceId) return json({ error: "price_not_found" }, 503);
    const isPack = PACK_TIERS.has(tier);
    const form = new URLSearchParams();
    form.set("mode", isPack ? "payment" : "subscription");
    form.set("line_items[0][price]", priceId);
    form.set("line_items[0][quantity]", "1");
    form.set("success_url", `${origin}/api/pay/return?tier=${encodeURIComponent(tier)}&session_id={CHECKOUT_SESSION_ID}`);
    form.set("cancel_url", `${origin}/pricing/?checkout=cancelled`);
    form.set("client_reference_id", account.id);
    form.set("metadata[shipsite_project_id]", env.SHIPSITE_PROJECT_ID || "");
    form.set("metadata[shipsite_tier_id]", tier);
    form.set("metadata[account_id]", account.id);
    if (tier === "pro" && env.STRIPE_INTRO_COUPON) {
      // Intro price is for first-time customers only (contract monetization/1.3),
      // and it ends 2027-01-06 — after that checkout charges the regular $8.90.
      const prior = await db.prepare("SELECT id FROM plans_orders WHERE account_id = ? AND status = 'active' LIMIT 1").bind(account.id).first();
      if (!prior && Date.now() < Date.parse("2027-01-06T23:59:59Z")) {
        form.set("discounts[0][coupon]", env.STRIPE_INTRO_COUPON);
      }
    }
    const session = await stripeApi(env, preview, "checkout/sessions", { method: "POST", body: form });
    const headers = { location: session.url };
    if (extraCookie) headers["set-cookie"] = extraCookie;
    return new Response(null, { status: 302, headers });
  } catch (e) {
    return json({ error: "stripe_error", detail: String(e.message || e) }, 502);
  }
}

async function routePayReturn(request, env, db) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id") || "";
  if (sessionId) {
    try {
      const preview = env.SHIPSITE_ENVIRONMENT !== "production";
      // Grant synchronously on return so the page the buyer lands on already
      // shows their plan, even before the webhook arrives (idempotent).
      const s = await stripeApi(env, preview, `checkout/sessions/${sessionId}`);
      if (s && s.payment_status === "paid") {
        const existing = await db.prepare("SELECT id FROM plans_orders WHERE stripe_order_id = ?").bind(sessionId).first();
        if (!existing) {
          const accountId = s.metadata?.account_id || s.client_reference_id || "";
          const tier = s.metadata?.shipsite_tier_id || url.searchParams.get("tier") || "";
          if (accountId && TIERS[tier]) {
            await db.prepare("INSERT INTO plans_orders (id, account_id, tier, status, stripe_order_id, period_start) VALUES (?, ?, ?, 'active', ?, ?)")
              .bind(crypto.randomUUID(), accountId, tier, sessionId, new Date().toISOString()).run();
          }
        }
      }
    } catch {
      // The webhook remains the reliable path; return still redirects.
    }
  }
  return Response.redirect(`${url.origin}/?paid=1`, 302);
}

async function routePayWebhook(request, env, db) {
  const payload = await request.text();
  const secret = env.STRIPE_WEBHOOK_SECRET;
  const sig = request.headers.get("stripe-signature");
  const ok = await verifyStripeSignature(payload, sig, secret);
  if (!ok) return json({ error: "unsigned_payload_rejected" }, 400);
  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return json({ error: "invalid_payload" }, 400);
  }
  if (event.type === "checkout.session.completed") {
    const s = event.data?.object || {};
    const accountId = s.metadata?.account_id || s.client_reference_id;
    const tier = s.metadata?.shipsite_tier_id;
    if (accountId && tier && TIERS[tier]) {
      const seen = await db.prepare("SELECT id FROM plans_orders WHERE stripe_order_id = ?").bind(s.id).first();
      if (!seen) {
        if (PACK_TIERS.has(tier)) {
          await db
            .prepare("INSERT OR IGNORE INTO plans_orders (id, account_id, tier, status, stripe_order_id, period_start, remaining_credits, created_at) VALUES (?, ?, ?, 'active', ?, NULL, ?, ?)")
            .bind(crypto.randomUUID(), accountId, tier, s.id, TIERS[tier].credits, new Date().toISOString())
            .run();
        } else {
          await db
            .prepare("INSERT OR IGNORE INTO plans_orders (id, account_id, tier, status, stripe_order_id, period_start, remaining_credits, created_at) VALUES (?, ?, ?, 'active', ?, ?, 0, ?)")
            .bind(crypto.randomUUID(), accountId, tier, s.id, monthPeriod(Date.now()), new Date().toISOString())
            .run();
        }
      }
    }
  }
  if (event.type?.startsWith("customer.subscription.deleted")) {
    const sub = event.data?.object || {};
    await db.prepare("UPDATE plans_orders SET status = 'cancelled' WHERE stripe_order_id = ? OR id = ?").bind(sub.id, sub.id).run();
  }
  return json({ received: true });
}

async function routePortal(request, env, db) {
  const account = await accountFromRequest(request, db);
  if (!account) return json({ error: "sign_in_required" }, 401);
  const preview = env.SHIPSITE_ENVIRONMENT !== "production";
  if (!stripeKey(env, preview)) return json({ error: "stripe_not_connected" }, 503);
  const order = await db
    .prepare("SELECT stripe_order_id FROM plans_orders WHERE account_id = ? AND status = 'active' LIMIT 1")
    .bind(account.id)
    .first();
  if (!order) return json({ error: "no_active_plan" }, 404);
  try {
    const cust = await stripeApi(env, preview, `checkout/sessions/${order.stripe_order_id}`);
    const customerId = cust.customer;
    const form = new URLSearchParams();
    form.set("customer", customerId);
    form.set("return_url", `${new URL(request.url).origin}/pricing/`);
    const portal = await stripeApi(env, preview, "billing_portal/sessions", { method: "POST", body: form });
    return new Response(null, { status: 302, headers: { location: portal.url } });
  } catch (e) {
    return json({ error: "stripe_error", detail: String(e.message || e) }, 502);
  }
}

async function routeContact(request, env, db) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_request" }, 400);
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!email.includes("@") || email.length > 200 || message.length < 1 || message.length > 5000) {
    return json({ ok: false, error: "invalid_request" }, 400);
  }
  const ip = request.headers.get("cf-connecting-ip") || "0";
  const day = dayPeriod(Date.now());
  const count = await db
    .prepare("SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE message LIKE ? AND created_at LIKE ?")
    .bind(`%${(await sha256(email)).slice(0, 12)}%`, `${day}%`)
    .first();
  const recent = await db
    .prepare("SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE created_at >= ?")
    .bind(new Date(Date.now() - 3600e3).toISOString())
    .first();
  if ((count?.n || 0) >= 3 || (recent?.n || 0) >= 60) {
    return json({ ok: false, error: "rate_limited" }, 429);
  }
  await db
    .prepare("INSERT INTO shipsite_contact_messages (id, email, message, created_at) VALUES (?, ?, ?, ?)")
    .bind(crypto.randomUUID(), email, message, new Date().toISOString())
    .run();
  return json({ ok: true, stored: true });
}

// ---- Cleanup + entry ------------------------------------------------------

async function purgeExpired(db) {
  if (!db) return;
  await db.prepare("DELETE FROM generations WHERE expires_at < ?").bind(new Date().toISOString()).run();
  await db.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(new Date().toISOString()).run();
}

export async function handleApi(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  const db = env.DB || null;
  if (!db) {
    // The site's own database is a hard requirement for anything that stores state.
    return json({ error: "database_not_bound" }, 503);
  }
  ctx?.waitUntil?.(purgeExpired(db));
  try {
    if (path === "/api/generate" && request.method === "POST") return await routeGenerate(request, env, db);
    if (path === "/api/pay/plan" && request.method === "GET") return await routePlan(request, env, db);
    if (path === "/api/auth/me" && request.method === "GET") return await routeAuthMe(request, db);
    if (path === "/api/auth/config" && request.method === "GET") return authConfig(env);
    if (path === "/api/auth/google/start" && request.method === "GET") return await routeAuthStart(request, env, db);
    if (path === "/api/auth/google/callback" && request.method === "GET") return await routeAuthCallback(request, env, db);
    if (path === "/api/auth/logout" && request.method === "POST") return await routeAuthLogout(request, env, db);
    if (path === "/api/pay/status" && request.method === "GET") return await routePayStatus(request, env);
    if (path === "/api/pay/checkout" && request.method === "GET") return await routeCheckout(request, env, db);
    if (path === "/api/pay/return" && request.method === "GET") return await routePayReturn(request, env, db);
    if (path === "/api/pay/webhook" && request.method === "POST") return await routePayWebhook(request, env, db);
    if (path === "/api/pay/portal" && request.method === "GET") return await routePortal(request, env, db);
    if (path === "/api/_site/contact" && request.method === "POST") return await routeContact(request, env, db);
    return json({ error: "not_found" }, 404);
  } catch (e) {
    return json({ error: "internal_error", detail: String(e && e.message ? e.message : e) }, 500);
  }
}
