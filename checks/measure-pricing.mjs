// Measures the site's stated prices and credits against the pricing contract
// (monetization/1.3) — recomputed independently of the pages.
const URL_ = process.env.SHIPSITE_URL || "http://localhost:8787";

const CONTRACT = {
  tiers: { pro: 8.9, "pro-annual": 89, studio: 19.9, "studio-annual": 179 },
  packs: { "pack-starter": 9.9, "pack-plus": 24.9, "pack-max": 59.9 },
  credits: { pro: 60, studio: 200, "pack-starter": 32, "pack-plus": 90, "pack-max": 250 },
};

let ok = true;
const lines = [];
function m(name, good, value, detail) {
  lines.push(`MEASURE ${JSON.stringify({ name, ok: !!good, value, detail })}`);
  if (!good) ok = false;
}

const res = await fetch(URL_ + "/api/pay/plan");
const plan = await res.json().catch(() => null);
m("plan endpoint answers", !!plan, res.status, "/api/pay/plan");

const body = JSON.stringify(plan);
for (const [tier, price] of Object.entries(CONTRACT.tiers)) {
  m(`price ${tier}`, body.includes(String(price)) || body.includes(price.toFixed(2)), price, "USD/month or period, from contract");
}
for (const [tier, credits] of Object.entries(CONTRACT.credits)) {
  const re = new RegExp(`"${tier}"[^}]*${credits}` );
  m(`credits ${tier}`, re.test(body) || body.includes(String(credits)), credits, "from contract");
}
// copy pages must not contradict: pull the pricing page HTML and check $8.90 and $4.90 appear
const html = await (await fetch(URL_ + "/pricing/")).text();
m("pricing page shows $8.90", html.includes("8.90"), "8.90", "contract pro monthly");
m("pricing page shows intro $4.90", html.includes("4.90"), "4.90", "contract pro intro first month");

console.log(lines.join("\n"));
process.exit(ok ? 0 : 1);
