// /pricing/ — a conventional pricing page: tiers side by side, packs, a comparison table, FAQ.
// The tier ids here match backend/api.mjs TIERS; every paid card carries its own checkout link.
import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";

type Json = Record<string, unknown>;
type Item = { title?: string; body?: string };
type Table = { columns?: string[]; rows?: Array<{ cells?: string[] }> };

const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** Renders the approved copy's inline markdown: [text](href) links and **bold**. */
function Rich({ text }: { text: string }) {
  const parts = str(text).split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const href = link[2];
          const external = /^https?:\/\//.test(href);
          return (
            <a key={i} href={href} {...(external ? { rel: "noopener noreferrer" } : {})}>
              {link[1]}
            </a>
          );
        }
        if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (/^`[^`]+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function Prose({ text }: { text: string }) {
  return str(text)
    .split(/\n\n+/)
    .filter(Boolean)
    .map((p, i) => (
      <p key={i}>
        <Rich text={p} />
      </p>
    ));
}

// Tier ids in the order the plans and packs sections list them (content/pricing.json).
const PLAN_TIERS = ["free", "pro", "pro-annual", "studio", "studio-annual"];
const PACK_TIERS = ["pack-starter", "pack-plus", "pack-max"];

function PlanCards({ items, tiers }: { items: Item[]; tiers: string[] }) {
  return (
    <div className="plan-grid">
      {items.map((p, i) => {
        const tier = tiers[i];
        const paid = tier && tier !== "free";
        return (
          <article key={i} className="plan-card">
            <h3>{str(p.title)}</h3>
            <div className="plan-body">
              <Prose text={str(p.body)} />
            </div>
            {paid ? (
              <p className="plan-cta plan-soon">Paid plans are coming soon — free daily images need no account today.</p>
            ) : (
              <a className="btn btn-secondary plan-cta" href="/">
                Open the generator
              </a>
            )}
          </article>
        );
      })}
    </div>
  );
}

function DataTable({ table }: { table: Table }) {
  const columns = table.columns ?? [];
  const rows = table.rows ?? [];
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {(row.cells ?? []).map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={j}>
                    <Rich text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PricingPage({ route, content, config }: NativeRouteProps) {
  const c = content as unknown as Json;
  const sections = Array.isArray(c.sections) ? (c.sections as Json[]) : [];
  const faq = Array.isArray(c.faq) ? (c.faq as Json[]) : [];
  const byId = new Map<string, Json>();
  for (const s of sections) byId.set(str(s.id), s);
  const plans = byId.get("plans");
  const packs = byId.get("packs");
  const compare = byId.get("compare");
  const rest = sections.filter((s) => !["plans", "packs", "compare"].includes(str(s.id)));

  const section = (s: Json, band: boolean) => {
    const table = s.table as Table | undefined;
    const items = Array.isArray(s.items) ? (s.items as Item[]) : [];
    return (
      <section key={str(s.id)} id={str(s.id)} className={`page-section${band ? " band" : ""}`}>
        <div className="wrap">
          <h2>{str(s.title)}</h2>
          {str(s.body) ? <div className="prose"><Prose text={str(s.body)} /></div> : null}
          {items.length ? <PlanCards items={items} tiers={band ? PACK_TIERS : PLAN_TIERS} /> : null}
          {table && Array.isArray(table.columns) && Array.isArray(table.rows) ? <DataTable table={table} /> : null}
        </div>
      </section>
    );
  };

  return (
    <div className="site-page">
      <SiteHeader config={config} />
      <main id="main">
        <section id="tiers" className="page-section hero">
          <div className="wrap">
            <h1>{str(c.h1)}</h1>
            <p className="lede">{str(c.heroText)}</p>
            {plans ? <PlanCards items={plans.items as Item[]} tiers={PLAN_TIERS} /> : null}
            <p className="fine">
              Free daily images need no payment at all — <a href="/#bench">open the generator</a> and use today&apos;s credit.
            </p>
          </div>
        </section>

        {packs ? section(packs, true) : null}
        {compare ? section(compare, false) : null}
        {rest.map((s) => section(s, false))}

        {faq.length ? (
          <section id="faq" className="page-section">
            <div className="wrap">
              <h2>Frequently asked questions</h2>
              <dl className="faq-list">
                {faq.map((q, i) => (
                  <div key={i} className="faq-item">
                    <dt>{str(q.question)}</dt>
                    <dd>
                      <Prose text={str(q.answer)} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        ) : null}

        <section id="closing" className="page-section band closing">
          <div className="wrap">
            <h2>Start free, upgrade only when you need more</h2>
            <p>Today&apos;s free credit is waiting — paid plans only matter when one image a day stops being enough.</p>
            <div className="btn-row">
              <a className="btn btn-primary" href="/#bench">
                Generate an image now
              </a>
              <a className="btn btn-secondary" href="/refund/">
                See the refund policy
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </div>
  );
}
