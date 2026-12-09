// Nano Banana 3 — site chrome: header and footer, styled by site-styles.ts.
"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteStyles } from "./site-styles";

type FooterGroup = { title: string; links: { label: string; href: string }[] };

export function BrandMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <path
        d="M13 3.2c4.6 0 9.3 4.7 9.3 10.2 0 5.6-4.2 9.4-9.3 9.4S3.7 19 3.7 13.4C3.7 7.9 8.4 3.2 13 3.2Z"
        fill="#E8A200"
        stroke="#221C10"
        strokeWidth="1.4"
      />
      <path d="M13 3.2c-1.6 2.4-2.4 6.2-2.4 10.2 0 4 .8 7.8 2.4 9.4" fill="none" stroke="#221C10" strokeWidth="1.1" opacity="0.55" />
      <path d="M11 2.4c1-.6 2.6-.7 3.6-.2" fill="none" stroke="#2F6B3A" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export type SiteConfigShape = {
  nav?: { label: string; href: string }[];
  brandLogo?: string | null;
  footerNote?: string | null;
  footerGroups?: { title: string; links: { label: string; href: string }[] }[];
  strings?: Record<string, unknown>;
};

export function SiteHeader({ config, currentPath, strings }: { config: SiteConfigShape; currentPath?: string; strings?: Record<string, unknown> }) {
  const fromRouter = usePathname();
  const pathname = currentPath ?? fromRouter ?? "/";
  const [open, setOpen] = useState(false);
  const nav: { label: string; href: string }[] = (config && config.nav) || [];
  const isActive = (href: string) => {
    const base = href.replace(/\/$/, "") || "/";
    return base === "/" ? pathname === "/" : pathname.startsWith(base);
  };
  return (
    <>
      <style href="nb3-site" precedence="default">{siteStyles()}</style>
      <header className="site-header">
      <div className="wrap">
        <a href="/" className="brand" aria-label="Nano Banana 3 home">
          {config?.brandLogo ? (
            <img src={config.brandLogo} className="brand-logo" alt="" width={26} height={26} />
          ) : (
            <BrandMark />
          )}
          <span>Nano Banana 3</span>
        </a>
        <nav className="site-nav" aria-label="Main">
          {nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-end">
          <a className="header-cta" href="/#bench">
            Generate an image
          </a>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              {open ? (
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className={`mobile-nav${open ? " open" : ""}`} aria-label="Main menu">
        {nav.map((item) => (
          <a key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        <a href="/#bench" onClick={() => setOpen(false)}>
          Generate an image
        </a>
      </nav>
    </header>
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfigShape }) {
  const groups: { title: string; links: { label: string; href: string }[] }[] =
    (config && config.footerGroups) || [];
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <a href="/" className="brand" style={{ marginBottom: "0.9rem" }}>
              <BrandMark />
              <span>Nano Banana 3</span>
            </a>
            <p className="footer-note">{config?.footerNote}</p>
          </div>
          {groups.map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-small">
          <span>© {new Date().getFullYear()} Nano Banana 3</span>
          <a href="/privacy/">Privacy</a>
          <a href="/terms/">Terms</a>
          <a href="/cookies/">Cookies</a>
        </div>
      </div>
    </footer>
  );
}

export default function SiteChrome({ config }: { config: SiteConfigShape }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader config={config} />
      <main id="main">{null}</main>
      <SiteFooter config={config} />
    </>
  );
}
