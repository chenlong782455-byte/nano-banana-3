// Legal pages: required titles, h1s and the no-affiliation / operator-reach lines.
const URL_ = process.env.SHIPSITE_URL || "http://localhost:8787";
const PAGES = [
  ["/privacy/", "Privacy Policy", /Nano Banana 3/i],
  ["/terms/", "Terms of Service", /Nano Banana 3/i],
  ["/cookies/", "Cookie Policy", /cookie/i],
  ["/refund/", "Refund Policy", /refund/i],
];
let ok = true;
for (const [route, h1Text, mustMatch] of PAGES) {
  const html = await (await fetch(URL_ + route)).text();
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "";
  const good = h1.includes(h1Text) && mustMatch.test(html);
  console.log(`MEASURE ${JSON.stringify({ name: `legal ${route}`, ok: good, value: h1.trim().slice(0, 60), detail: h1Text })}`);
  if (!good) ok = false;
}
process.exit(ok ? 0 : 1);
