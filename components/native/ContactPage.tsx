// /contact/ — a working contact form beside what to write about, then the page's own sections.
import { Section, Container, Cards, Closing } from "../Layout";
import SiteHeader, { SiteFooter } from "../site/SiteChrome";
import ContactForm from "../site/ContactForm";
import { Rich, Prose } from "../site/ContentPage";
import type { NativeRouteProps } from "./registry";

type Json = Record<string, unknown>;

type Str = string | { text?: string } | undefined;
const str = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "text" in value) return String((value as Str & object).text ?? "");
  return "";
};

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const c = content as unknown as Json;
  const sections = (Array.isArray(c.sections) ? c.sections : []) as Array<Record<string, unknown>>;
  const rest = sections.filter((s) => s.id !== "contact");
  const contact = sections.find((s) => s.id === "contact");
  const items = ((contact?.items ?? []) as Array<Record<string, unknown>>).filter((it) => str(it.title) || str(it.body));

  return (
    <div className="page contact-page">
      <SiteHeader config={config as never} />
      <main id="main">
        <Section id="write" level={1} title={str(c.h1)} lead={str(c.heroText)} band className="hero contact-hero">
          <Container>
            <div className="contact-grid">
              <div className="contact-form-col">
                <h2 className="contact-form-title">Write to us</h2>
                <ContactForm />
              </div>
              <div className="contact-info">
                {items.map((it, i) => (
                  <div key={i} className="contact-info-item">
                    <h3>{str(it.title)}</h3>
                    <Prose text={str(it.body)} />
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </Section>
        {rest.map((s, i) => (
          <Section key={i} id={String(s.id ?? i)} title={str(s.title)} lead={str(s.lead)}>
            <div className="ss-flow">
              <Rich text={str(s.body)} />
            </div>
          </Section>
        ))}
        {rest.length ? null : null}
        {(() => {
          const faq = Array.isArray(c.faq) ? (c.faq as Array<{ question: string; answer: string }>) : [];
          return faq.length ? (
            <Section id="faq" title="Frequently asked questions">
              <dl className="faq">
                {faq.map((q, i) => (
                  <div key={i} className="faq-item">
                    <dt>{q.question}</dt>
                    <dd><Prose text={q.answer} /></dd>
                  </div>
                ))}
              </dl>
            </Section>
          ) : null;
        })()}
        <Closing id="start" title="Try the generator" line="Most questions are answered fastest by generating an image yourself." action={<a className="btn btn-primary" href="/">Open Nano Banana 3</a>} />
      </main>
      <SiteFooter config={config as never} />
    </div>
  );
}

export { Cards };
