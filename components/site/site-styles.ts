// Nano Banana 3 — Print Rail Studio design system.
// One stylesheet for the whole site: tokens once, then chrome, tool bench,
// and the shared content pieces every page composes from.

const CSS = String.raw`
:root {
  --paper: #F6F1E5;
  --paper-raise: #FDFAF2;
  --ink: #221C10;
  --ink-soft: #5F5540;
  --ink-faint: #8A7E63;
  --banana: #E8A200;
  --banana-deep: #B87A00;
  --banana-soft: rgba(232, 162, 0, 0.16);
  --line: #DCCFAF;
  --line-strong: #B9A87F;
  --error: #A3301F;
  --ok: #2F6B3A;
  --radius-card: 14px;
  --radius-ctl: 8px;
  --font-display: Georgia, "Times New Roman", serif;
  --font-text: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --step--1: 0.875rem;
  --step-0: 1rem;
  --step-1: 1.25rem;
  --step-2: 1.5rem;
  --step-3: 2rem;
  --step-4: 2.6rem;
  --step-5: 3.4rem;
  --measure: 62ch;
  --edge: clamp(1.25rem, 4vw, 2.5rem);
  --section-gap: clamp(3.5rem, 8vw, 5.5rem);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { transition: none !important; animation: none !important; }
}
body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-text);
  font-size: var(--step-0);
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; display: block; }
a { color: var(--ink); text-decoration-color: var(--banana-deep); text-underline-offset: 3px; }
a:hover { color: var(--banana-deep); }
:focus-visible { outline: 2px solid var(--banana-deep); outline-offset: 2px; border-radius: 2px; }

.skip-link {
  position: absolute; left: -999px; top: 0; z-index: 60;
  background: var(--ink); color: var(--paper); padding: 0.75rem 1rem;
  border-radius: 0 0 var(--radius-ctl) 0; font-weight: 600;
}
.skip-link:focus { left: 0; }

.wrap { max-width: 1120px; margin: 0 auto; padding-left: var(--edge); padding-right: var(--edge); }
.wrap-prose { max-width: 880px; margin: 0 auto; padding-left: var(--edge); padding-right: var(--edge); }

/* ---------- Header ---------- */
.site-header {
  border-bottom: 1px solid var(--line);
  background: var(--paper);
  position: relative; z-index: 40;
}
.site-header .wrap {
  display: flex; align-items: center; gap: 1.25rem;
  min-height: 64px;
}
.brand {
  display: inline-flex; align-items: center; gap: 0.6rem;
  font-family: var(--font-display); font-size: 1.15rem; font-weight: 700;
  text-decoration: none; color: var(--ink); margin-right: 0.5rem;
}
.brand:hover { color: var(--ink); }
.brand svg { display: block; }
.site-nav { display: flex; align-items: center; gap: 1.4rem; margin-left: 0.75rem; }
.site-nav a {
  text-decoration: none; color: var(--ink); font-weight: 550; font-size: 0.95rem;
  padding: 0.45rem 0.1rem; border-bottom: 2px solid transparent;
}
.site-nav a:hover { border-bottom-color: var(--banana); }
.site-nav a[aria-current="page"] { border-bottom-color: var(--banana-deep); }
.header-end { margin-left: auto; display: flex; align-items: center; gap: 0.9rem; }
.header-cta {
  display: inline-flex; align-items: center; text-decoration: none;
  font-weight: 600; font-size: 0.9rem;
  background: var(--ink); color: var(--paper);
  padding: 0.5rem 0.95rem; border-radius: var(--radius-ctl); min-height: 40px;
}
.header-cta:hover { background: var(--banana-deep); color: var(--ink); }
.menu-btn {
  display: none; appearance: none; background: none; border: 1px solid var(--line-strong);
  border-radius: var(--radius-ctl); min-width: 44px; min-height: 44px;
  align-items: center; justify-content: center; cursor: pointer; color: var(--ink);
}
.menu-btn:hover { background: var(--banana-soft); }
.mobile-nav {
  display: none; border-top: 1px solid var(--line); background: var(--paper-raise);
}
.mobile-nav.open { display: block; }
.mobile-nav a {
  display: block; padding: 0.9rem var(--edge); text-decoration: none;
  font-weight: 600; border-bottom: 1px solid var(--line);
}
.mobile-nav a[aria-current="page"] { background: var(--banana-soft); }
@media (max-width: 820px) {
  .site-nav, .header-cta { display: none; }
  .menu-btn { display: inline-flex; }
}

/* ---------- Footer ---------- */
.site-footer { border-top: 1px solid var(--line); margin-top: var(--section-gap); }
.footer-grid {
  display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 2rem;
  padding: 2.5rem 0 1.5rem;
}
.footer-grid h3 { font-size: var(--step--1); text-transform: none; margin: 0 0 0.75rem; color: var(--ink); font-weight: 700; }
.footer-grid ul { list-style: none; margin: 0; padding: 0; }
.footer-grid li { margin: 0.45rem 0; }
.footer-grid a { text-decoration: none; color: var(--ink-soft); font-size: 0.92rem; }
.footer-grid a:hover { color: var(--banana-deep); text-decoration: underline; }
.footer-note {
  color: var(--ink-soft); font-size: 0.85rem; max-width: 42ch; line-height: 1.5; margin: 0;
}
.footer-small {
  border-top: 1px solid var(--line); padding: 1.1rem 0 2rem;
  color: var(--ink-faint); font-size: 0.85rem;
  display: flex; flex-wrap: wrap; gap: 1rem; justify-content: space-between;
}
@media (max-width: 820px) { .footer-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 480px) { .footer-grid { grid-template-columns: 1fr; } }

/* ---------- Page head ---------- */
.page-head { padding: clamp(2rem, 6vw, 3.5rem) 0 2rem; }
.page-head h1 {
  font-family: var(--font-display); font-weight: 700;
  font-size: clamp(var(--step-3), 4.5vw, var(--step-5));
  line-height: 1.12; margin: 0 0 0.9rem; max-width: 24ch; text-wrap: balance;
}
.lede { font-size: var(--step-1); color: var(--ink-soft); max-width: 56ch; margin: 0; text-wrap: pretty; }

/* ---------- Sections ---------- */
.section { margin-top: var(--section-gap); }
.section > h2 {
  font-family: var(--font-display); font-weight: 700;
  font-size: clamp(var(--step-2), 3vw, var(--step-3));
  line-height: 1.2; margin: 0 0 1rem; max-width: 30ch; text-wrap: balance;
}
.section .section-body { max-width: var(--measure); }
.section .section-body p { margin: 0 0 0.9rem; text-wrap: pretty; }
.two-col { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 2.5rem; align-items: start; }
@media (max-width: 820px) { .two-col { grid-template-columns: 1fr; } }

/* ---------- Facts plates / tables ---------- */
.facts-table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
.facts-table caption { text-align: left; color: var(--ink-faint); font-size: var(--step--1); padding-bottom: 0.6rem; }
.facts-table th, .facts-table td { text-align: left; padding: 0.65rem 1rem 0.65rem 0; vertical-align: top; border-bottom: 1px solid var(--line); }
.facts-table th { font-weight: 700; }
.facts-table tr:last-child td { border-bottom: 0; }
.facts-table td.num { font-variant-numeric: tabular-nums; }

/* ---------- Step list ---------- */
.steps { list-style: none; counter-reset: step; margin: 1.5rem 0 0; padding: 0; display: grid; gap: 1.1rem; }
.steps li {
  counter-increment: step; position: relative; padding-left: 3.2rem;
}
.steps li::before {
  content: counter(step);
  position: absolute; left: 0; top: 0.1rem;
  width: 2rem; height: 2rem; display: flex; align-items: center; justify-content: center;
  background: var(--banana-soft); color: var(--ink);
  border-radius: 50%; font-weight: 700; font-size: 0.95rem;
}
.steps li strong { display: block; margin-bottom: 0.15rem; }
.steps li p { margin: 0; color: var(--ink-soft); }

/* ---------- Cards (examples, plans, comparisons) ---------- */
.card-grid { display: grid; gap: 1.25rem; margin-top: 1.5rem; }
.card-grid.cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.card-grid.cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (max-width: 900px) { .card-grid.cols-3, .card-grid.cols-2 { grid-template-columns: 1fr; } }
.card {
  background: var(--paper-raise); border-radius: var(--radius-card);
  padding: 1.25rem 1.35rem; border: 1px solid var(--line);
}
.card h3 { margin: 0 0 0.5rem; font-size: var(--step-1); font-family: var(--font-display); }
.card p { margin: 0 0 0.6rem; color: var(--ink-soft); }
.card p:last-child { margin-bottom: 0; }

/* ---------- FAQ ---------- */
.faq { margin-top: 1.25rem; max-width: var(--measure); }
.faq details { border-bottom: 1px solid var(--line); }
.faq summary {
  cursor: pointer; padding: 0.95rem 0; font-weight: 650; list-style: none;
  display: flex; justify-content: space-between; align-items: baseline; gap: 1rem;
}
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: "+"; color: var(--banana-deep); font-weight: 700; flex: none; }
.faq details[open] summary::after { content: "–"; }
.faq .faq-a { padding: 0 0 1.1rem; color: var(--ink-soft); text-wrap: pretty; }
.faq .faq-a p { margin: 0 0 0.7rem; }
.faq .faq-a p:last-child { margin-bottom: 0; }

/* ---------- Closing / CTA ---------- */
.closing {
  margin-top: var(--section-gap);
  background: var(--ink); color: var(--paper);
  border-radius: var(--radius-card); padding: clamp(1.75rem, 4vw, 2.75rem);
}
.closing h2 { font-family: var(--font-display); color: var(--paper); margin: 0 0 0.75rem; font-size: var(--step-3); line-height: 1.15; max-width: 28ch; }
.closing p { color: rgba(246, 241, 229, 0.82); max-width: 52ch; margin: 0 0 1.25rem; }

/* ---------- Buttons ---------- */
.btn {
  appearance: none; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem;
  font: inherit; font-weight: 650; text-decoration: none; cursor: pointer;
  border-radius: var(--radius-ctl); border: 1px solid transparent;
  padding: 0.7rem 1.3rem; min-height: 44px; font-size: 0.98rem;
  transition: background 140ms ease, color 140ms ease;
}
.btn-primary { background: var(--banana); color: var(--ink); border-color: var(--banana-deep); }
.btn-primary:hover { background: var(--banana-deep); border-color: var(--banana-deep); }
.btn-primary:active { background: var(--ink); color: var(--paper); }
.btn-primary[aria-disabled="true"] { background: var(--banana-soft); color: var(--ink-faint); border-color: var(--line-strong); cursor: not-allowed; }
.btn-secondary { background: transparent; color: var(--ink); border-color: var(--line-strong); }
.btn-secondary:hover { background: var(--banana-soft); }
.btn-ink { background: var(--paper); color: var(--ink); }
.btn-ink:hover { background: var(--banana); }
.btn .btn-busy { display: none; }
.btn.is-busy { pointer-events: none; }
.btn-row { display: flex; flex-wrap: wrap; gap: 0.9rem; align-items: center; }
.btn-block { width: 100%; }

/* ---------- Tool bench (home) ---------- */
.bench {
  margin-top: 2rem;
  background: var(--paper-raise); border: 1px solid var(--line);
  border-radius: var(--radius-card);
  display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 0; overflow: hidden;
}
.bench-form { padding: 1.6rem; border-right: 1px solid var(--line); display: flex; flex-direction: column; gap: 1.1rem; }
.bench-print { padding: 1.6rem; display: flex; flex-direction: column; gap: 1rem; }
@media (max-width: 820px) {
  .bench { grid-template-columns: 1fr; }
  .bench-form { border-right: 0; border-bottom: 1px solid var(--line); }
}
.bench label.field-label { font-weight: 700; font-size: 0.92rem; display: block; margin-bottom: 0.4rem; }
.bench textarea {
  width: 100%; min-height: 130px; resize: vertical;
  font: inherit; color: var(--ink); background: var(--paper);
  border: 1px solid var(--line-strong); border-radius: var(--radius-ctl);
  padding: 0.75rem 0.85rem; line-height: 1.5;
}
.bench textarea:hover { border-color: var(--banana-deep); }
.field-hint { color: var(--ink-faint); font-size: 0.8rem; margin: 0.35rem 0 0; }
.ratio-row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.ratio-chip { position: relative; }
.ratio-chip input {
  position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; margin: 0;
}
.ratio-chip span {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 44px; padding: 0 0.9rem;
  border: 1px solid var(--line-strong); border-radius: var(--radius-ctl);
  font-weight: 650; font-size: 0.92rem; background: var(--paper); color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.ratio-chip input:checked + span { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.ratio-chip input:hover + span { border-color: var(--banana-deep); }
.ratio-chip input:focus-visible + span { outline: 2px solid var(--banana-deep); outline-offset: 2px; }
.bench-progress { display: none; }
.bench-progress.show { display: block; }
.bench-progress .stage-line { font-size: 0.9rem; font-weight: 600; margin: 0 0 0.45rem; }
.progress-track { height: 10px; background: var(--banana-soft); border-radius: 999px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--banana); border-radius: 999px; transition: width 400ms ease; }
.bench-output-caption { color: var(--ink-soft); font-size: 0.9rem; margin: 0; }
.tool-note { color: var(--ink-faint); font-size: 0.85rem; margin: 0; line-height: 1.5; }
.tool-note a { color: var(--ink-soft); }
.state-line { font-size: 0.9rem; font-weight: 600; margin: 0; }
.state-line.error { color: var(--error); }

.print-frame {
  background: #fff; border: 1px solid var(--line-strong); border-radius: 4px;
  padding: 10px; position: relative;
}
.print-frame img { width: 100%; height: auto; border-radius: 2px; }
.print-tape {
  position: absolute; top: -12px; left: 50%; transform: translateX(-50%) rotate(-2deg);
  width: 120px; height: 26px; background: var(--banana-soft);
  border: 1px solid var(--line-strong); border-radius: 2px;
}
.print-empty {
  aspect-ratio: 1 / 1; border: 1px dashed var(--line-strong); border-radius: 2px;
  display: flex; align-items: center; justify-content: center; text-align: center;
  color: var(--ink-faint); font-size: 0.9rem; padding: 1rem;
}
.wait-offer {
  font-size: 0.88rem; color: var(--ink-soft); margin: 0; line-height: 1.5;
}

/* ---------- Comparison table ---------- */
.compare-table { width: 100%; border-collapse: collapse; font-size: 0.93rem; }
.compare-table th, .compare-table td { padding: 0.7rem 0.9rem 0.7rem 0; text-align: left; vertical-align: top; border-bottom: 1px solid var(--line); }
.compare-table thead th { font-weight: 700; }
.compare-table td.num, .compare-table th.num { font-variant-numeric: tabular-nums; }
.table-scroll { overflow-x: auto; }
@media (max-width: 700px) {
  .compare-table { font-size: 0.88rem; }
}

/* ---------- Prompt gallery ---------- */
.prompt-card { position: relative; }
.prompt-text {
  background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius-ctl);
  padding: 0.85rem 1rem; font-size: 0.92rem; line-height: 1.55; margin: 0.75rem 0;
  font-style: italic; color: var(--ink);
}
.copy-btn { min-height: 36px; padding: 0.35rem 0.8rem; font-size: 0.85rem; }

/* Copyable prompt blocks (mono sections) */
.prompt-block {
  background: var(--paper-raise); border: 1px solid var(--line); border-radius: var(--radius-ctl);
  padding: 0.85rem 1rem; margin: 0.75rem 0; max-width: 100%; overflow-x: auto;
}
.prompt-block code {
  font-family: var(--mono, ui-monospace, monospace); font-size: 0.88rem; line-height: 1.55;
  white-space: pre-wrap; word-break: break-word; color: var(--ink);
}

/* ---------- Contact form ---------- */
.contact-form { max-width: 560px; display: grid; gap: 1rem; margin-top: 1.5rem; }
.contact-form label { font-weight: 700; font-size: 0.92rem; display: block; margin-bottom: 0.35rem; }
.contact-form input, .contact-form textarea {
  width: 100%; font: inherit; color: var(--ink); background: var(--paper-raise);
  border: 1px solid var(--line-strong); border-radius: var(--radius-ctl);
  padding: 0.7rem 0.85rem;
}
.contact-form textarea { min-height: 140px; resize: vertical; }
.contact-form input:hover, .contact-form textarea:hover { border-color: var(--banana-deep); }

/* ---------- Pricing ---------- */
.plan-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; margin-top: 1.5rem; align-items: stretch; }
@media (max-width: 900px) { .plan-grid { grid-template-columns: 1fr; } }
.plan-card { display: flex; flex-direction: column; }
.plan-card.featured { border-color: var(--banana-deep); border-width: 2px; background: var(--paper); }
.plan-price { font-family: var(--font-display); font-size: var(--step-4); font-weight: 700; line-height: 1; margin: 0.4rem 0 0.2rem; }
.plan-price small { font-size: var(--step--1); font-weight: 400; color: var(--ink-soft); font-family: var(--font-text); }
.plan-was { color: var(--ink-faint); font-size: 0.88rem; margin: 0 0 0.6rem; }
.plan-list { list-style: none; margin: 0.9rem 0 1.25rem; padding: 0; display: grid; gap: 0.45rem; }
.plan-list li { padding-left: 1.4rem; position: relative; color: var(--ink-soft); font-size: 0.93rem; }
.plan-list li::before { content: "—"; position: absolute; left: 0; color: var(--banana-deep); }
.plan-card .btn { margin-top: auto; }
.plan-cta { margin-top: auto; }
.plan-soon { margin: 0; padding: 12px 16px; border: 1px dashed var(--line-strong); border-radius: var(--radius-control); color: var(--ink-faint); font-size: 0.875rem; }

/* ---------- Prose pages ---------- */
.prose { max-width: var(--measure); }
.prose p { margin: 0 0 0.9rem; text-wrap: pretty; }
.prose ul, .prose ol { margin: 0 0 1rem; padding-left: 1.4rem; }
.prose li { margin-bottom: 0.4rem; }
.prose h2 { margin-top: 2.2rem; }
.prose h3 { margin-top: 1.6rem; font-size: var(--step-1); font-family: var(--font-display); }

/* ---------- Long-copy index ---------- */
.page-index { background: var(--paper-raise); border: 1px solid var(--line); border-radius: var(--radius-card); padding: 1.25rem 1.5rem; margin-top: 1.75rem; }
.page-index h2 { font-size: var(--step-0); margin: 0 0 0.6rem; }
.page-index ol { margin: 0; padding-left: 1.3rem; columns: 2; column-gap: 2.5rem; }
.page-index li { margin-bottom: 0.35rem; break-inside: avoid; }
.page-index a { text-decoration: none; }
.page-index a:hover { text-decoration: underline; }
@media (max-width: 700px) { .page-index ol { columns: 1; } }

/* ---------- Account area ---------- */
.account-area { font-size: 0.9rem; }
.account-area .account-email { color: var(--ink-soft); }
`;

export function siteStyles(): string {
  return CSS;
}
