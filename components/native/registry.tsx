import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import HowItWorksPage from "./HowItWorksPage";
import NanoBanana3AlternativesPage from "./NanoBanana3AlternativesPage";
import NanoBanana3VsMidjourneyPage from "./NanoBanana3VsMidjourneyPage";
import NanoBanana3VsProPage from "./NanoBanana3VsProPage";
import PricingPage from "./PricingPage";
import PrivacyPage from "./PrivacyPage";
import PromptsPage from "./PromptsPage";
import RefundPage from "./RefundPage";
import TermsPage from "./TermsPage";
import WhatIsNanoBanana3Page from "./WhatIsNanoBanana3Page";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/how-it-works/": HowItWorksPage,
  "/nano-banana-3-alternatives/": NanoBanana3AlternativesPage,
  "/nano-banana-3-vs-midjourney/": NanoBanana3VsMidjourneyPage,
  "/nano-banana-3-vs-pro/": NanoBanana3VsProPage,
  "/pricing/": PricingPage,
  "/privacy/": PrivacyPage,
  "/prompts/": PromptsPage,
  "/refund/": RefundPage,
  "/terms/": TermsPage,
  "/what-is-nano-banana-3/": WhatIsNanoBanana3Page,
};

