// / — Nano Banana 3's home: the generator bench first, the facts under it.
// One page component for this route; the chrome is rendered by the page.

import type { PageContent, Route, SiteConfig } from "@/lib/content";
import { Closing, Container, Section, pointColumns } from "@/components/Layout";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { RichTable } from "@/components/site/ContentPage";
import GeneratorTool from "./GeneratorTool";
import { uiStringsFor } from "@/lib/ui-strings";

type Json = Record<string, unknown>;

const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** Renders the approved copy's inline markdown: [text](href) links and `code`. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/g).filter(Boolean);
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
        const code = part.match(/^`([^`]+)`$/);
        if (code) return <code key={i}>{code[1]}</code>;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function Prose({ text }: { text: string }) {
  return str(text)
    .split(/\n\n+/)
    .map((p, i) => (
      <p key={i}>
        <Rich text={p} />
      </p>
    ));
}

function ToolSection({ tool, content }: { tool: ReturnType<typeof uiStringsFor>["tool"]; content: Json }) {
  return (
    <Container>
      <h1 className="home-h1">{str(content.h1)}</h1>
      <p className="home-lede">{str(content.heroText)}</p>
      <GeneratorTool strings={tool} />
    </Container>
  );
}

export default function HomePage({ route, content, config }: { route: Route; content: PageContent; config: SiteConfig }) {
  const c = content as unknown as Json;
  const cfg = config as unknown as Json;
  const strings = uiStringsFor("en");
  const sections = Array.isArray(c.sections) ? (c.sections as Json[]) : [];
  const faq = Array.isArray(c.faq) ? (c.faq as Json[]) : [];

  return (
    <div className="site-page">
      <SiteHeader config={cfg} strings={strings} />
      <main id="main">
        <section id="bench" className="home-bench">
          <ToolSection tool={strings.tool} content={c} />
        </section>

        {sections.map((section) => {
          const id = str(section.id);
          const title = str(section.title);
          const body = str(section.body);
          const table = section.table as { columns?: unknown; rows?: unknown } | undefined;
          const steps = Array.isArray(section.steps) ? (section.steps as Json[]) : [];
          const items = Array.isArray(section.items) ? (section.items as Json[]) : [];
          return (
            <Section key={id} id={id} title={title} level={2}>
              {body ? <Prose text={body} /> : null}
              {table && Array.isArray(table.columns) && Array.isArray(table.rows) ? (
                <RichTable table={table as Json} />
              ) : null}
              {steps.length ? (
                <ol className="ss-points steps">
                  {steps.map((s, i) => (
                    <li key={i}>
                      <div>
                        <p className="ss-point-title">{str(s.title)}</p>
                        <p><Rich text={str(s.body)} /></p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : null}
              {items.length ? (
                <ul className="ss-points" data-columns={pointColumns(items.length)}>
                  {items.map((it, i) => (
                    <li key={i}>
                      <div>
                        <p className="ss-point-title">{str(it.title)}</p>
                        <p><Rich text={str(it.body)} /></p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </Section>
          );
        })}

        {faq.length ? (
          <Section id="faq" title={str((c.faqTitle as Json | undefined)?.text) || "Frequently asked questions"} level={2}>
            <dl className="faq-list">
              {faq.map((q, i) => (
                <div key={i} className="faq-item">
                  <dt>{str(q.question)}</dt>
                  <dd><Prose text={str(q.answer)} /></dd>
                </div>
              ))}
            </dl>
          </Section>
        ) : null}
      </main>
      <Closing
        title={str(c.closingTitle)}
        line={str(c.closingText)}
        action={
          <span className="btn-row">
            <a className="btn btn-primary" href={str((c.ctas as Json[] | undefined)?.[0]?.href)}>
              {str((c.ctas as Json[] | undefined)?.[0]?.label)}
            </a>
            <a className="btn btn-secondary" href={str((c.ctas as Json[] | undefined)?.[1]?.href)}>
              {str((c.ctas as Json[] | undefined)?.[1]?.label)}
            </a>
          </span>
        }
      />
      <SiteFooter config={cfg} />
    </div>
  );
}
