// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>;
// the platform ships no stylesheet of its own, so the site's look is this
// recipe and the styles its engineer writes. Rules that fetch, execute or
// cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#F3F1EA;--surface:#FFFFFF;--text:#1B1814;--text-dim:#6B5B12;--accent:#F2B705;--ink-on-accent:#1B1814;--edge:#8A8272;--edge-soft:#D8D3C4;--radius-card:14px;--radius-control:8px;} body{background:var(--background);color:var(--text);font-family:'Source Sans 3',system-ui,sans-serif;font-size:18px;line-height:1.55;} h1,h2,h3{font-family:'Anton','Arial Narrow',sans-serif;font-weight:400;letter-spacing:-0.01em;text-wrap:balance;} p,li,figcaption{text-wrap:pretty;} header{background:#EDEAE1;} .bench-left{background:#FAF8F2;} .tape{background:var(--accent);color:var(--ink-on-accent);} button:active{background:#060504;transform:translateY(2px);} @media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important;}}";
