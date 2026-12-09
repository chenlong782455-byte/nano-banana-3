// Shared renderer for the long-copy pages: one reading body per kind of page.
// - "article": a guide (what-is, how-it-works, prompts, alternatives)
// - "comparison": the two tested-versus pages (vs-pro, vs-midjourney) — same reading body,
//   a band hero and verdict-tinted callouts, because they argue rather than explain
// - "legal": the policy pages — prose only, ending at the contact form
// Each kind keeps its own hero treatment; the reading column, tables, FAQ and closing are the system's.
import type { ReactNode } from "react";
import { Cards, Closing, Section, pointColumns } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "./SiteChrome";
import { md } from "./md";

type Json = Record<string, unknown>;
export const str = (v: unknown): string => (typeof v === "string" ? v : "");
const arr = (v: unknown): Json[] => (Array.isArray(v) ? (v as Json[]) : []);

export function Rich({ text }: { text: string }) {
  return <>{md(text)}</>;
}

export function Prose({ text }: { text: string }) {
  return str(text)
    .split(/\n\n+/)
    .map((p, i) => (
      <p key={i}>
        <Rich text={p} />
      </p>
    ));
}

export function RichTable({ table }: { table: Json }) {
  const columns = arr(table.columns).map(str);
  const rows = arr(table.rows);
  const checked = str(table.lastCheckedAt);
  return (
    <figure className="table-block">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const cells = arr(row.cells).map(str);
              const source = str(row.sourceUrl);
              const last = cells.length - 1;
              return (
                <tr key={i}>
                  {cells.map((cell, j) => (
                    <td key={j}>
                      {j === 0 ? <strong>{cell}</strong> : j === last && source ? (
                        <a className="source-link" href={source} target="_blank" rel="noopener noreferrer">
                          <Rich text={cell} />
                        </a>
                      ) : (
                        <Rich text={cell} />
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {checked ? (
        <figcaption className="table-note">
          Checked against the sources on <time dateTime={checked}>{checked}</time>.
        </figcaption>
      ) : null}
    </figure>
  );
}

export function Faq({ faq }: { faq: Json[] }) {
  if (!faq.length) return null;
  return (
    <Section id="faq" title="Frequently asked questions" level={2}>
      <dl className="faq-list">
        {faq.map((q, i) => (
          <div key={i} className="faq-item">
            <dt>{str(q.question)}</dt>
            <dd><Prose text={str(q.answer)} /></dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function SectionBody({ s, monoItems }: { s: Json; monoItems?: boolean }) {
  const table = s.table as Json | undefined;
  const items = arr(s.items);
  const steps = arr(s.steps);
  return (
    <>
      {str(s.body) ? <Prose text={str(s.body)} /> : null}
      {table ? <RichTable table={table} /> : null}
      {steps.length ? (
        <ol className="ss-points steps">
          {steps.map((st, i) => (
            <li key={i}>
              <div>
                <p className="ss-point-title">{str(st.title)}</p>
                <p><Rich text={str(st.body)} /></p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {items.length ? (
        <Cards>
          {items.map((it, i) => (
            <div key={i} className={`card${monoItems ? " card-prompt" : ""}`}>
              <p className="card-title">{str(it.title)}</p>
              {monoItems && str(it.body) ? <pre className="prompt-block"><code>{str(it.body)}</code></pre> : <Prose text={str(it.body)} />}
            </div>
          ))}
        </Cards>
      ) : null}
    </>
  );
}

function ClosingTo({ title, line, cta }: { title: string; line: string; cta: Json }) {
  return (
    <Closing title={title} line={line} action={<a className="btn btn-primary" href={str(cta.href)}>{str(cta.label)}</a>} />
  );
}

export type ContentPageVariant = "article" | "comparison" | "legal";

export default function ContentPage({
  content,
  config,
  variant,
  monoItems,
  children,
}: {
  content: Json;
  config: unknown;
  variant: ContentPageVariant;
  /** Style each section's item cards as copyable prompt blocks (the prompts page). */
  monoItems?: boolean;
  /** Extra content between the hero and the sections (e.g. a page index). */
  children?: ReactNode;
}) {
  const cfg = config;
  const ctas = arr(content.ctas);
  const faq = arr(content.faq);
  const sections = arr(content.sections);
  const legal = variant === "legal";
  const hero = (
    <Section id="top" className={legal ? "legal-hero" : variant === "comparison" ? "vs-hero" : "article-hero"} level={1}>
      <h1 className="page-h1">{str(content.h1)}</h1>
      {str(content.heroText) ? <p className="page-lede">{str(content.heroText)}</p> : null}
    </Section>
  );
  return (
    <div className={`site-page variant-${variant}`}>
      <SiteHeader config={cfg as never} />
      <main id="main">
        {hero}
        {children}
        {sections.map((s) => (
          <Section key={str(s.id)} id={str(s.id)} title={str(s.title)} level={2}>
            <SectionBody s={s} monoItems={monoItems} />
          </Section>
        ))}
        <Faq faq={faq} />
      </main>
      {ctas.length ? (
        <ClosingTo
          title={variant === "comparison" ? "Run your own comparison" : legal ? "Questions about this policy" : "Put it to work"}
          line={variant === "legal" ? "Anything here unclear, or a question about your data? Write to us and we answer." : "The fastest way to settle any question on this page is one image of your own."}
          cta={ctas[0]}
        />
      ) : (
        <ClosingTo
          title="Questions about this policy"
          line="Anything here unclear, or a question about your data? Write to us and we answer."
          cta={{ label: "Contact us", href: "/contact/" }}
        />
      )}
      <SiteFooter config={cfg as never} />
    </div>
  );
}
