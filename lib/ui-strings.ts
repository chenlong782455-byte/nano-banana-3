// Nano Banana 3 — every word the site's own code writes for a visitor,
// by key. The site is English-only: uiStringsFor returns the English map.
// A client component never imports lib/site-config; pages pass these as props.

export interface ToolStrings {
  benchLabel: string;
  promptLabel: string;
  promptPlaceholder: string;
  promptHint: string;
  ratioLabel: string;
  progressLabel: string;
  stages: string[];
  notReadyLabel: string;
  readyLabel: string;
  busyLabel: string;
  freeLine: string;
  emptyText: string;
  resultAlt: string;
  resultCaption: string;
  creditsLeft: string;
  limitReached: string;
  notConnected: string;
  errorGeneric: string;
  downloadLabel: string;
  printNote: string;
  waitOfferText: string;
  waitOfferLink: string;
  waitOfferHref: string;
  dismissLabel: string;
  captchaNote: string;
  captchaFailed: string;
}

const toolStringsEn: ToolStrings = {
  benchLabel: "Image generator bench",
  promptLabel: "Describe the image",
  promptPlaceholder:
    "A whole roasted banana bread on a windowsill, morning light, 50mm photo",
  promptHint: "a sentence of detail works better than a list of keywords",
  ratioLabel: "Aspect ratio",
  progressLabel: "Generation progress",
  stages: [
    "Reading your description…",
    "Composing the image…",
    "Rendering the final print…",
  ],
  notReadyLabel: "Describe the image first",
  readyLabel: "Generate with Nano Banana 3",
  busyLabel: "Generating…",
  freeLine: "Your first image each day is free — 1 credit, no account.",
  emptyText: "Your print appears here.",
  resultAlt: "The image Nano Banana 3 generated from your prompt",
  resultCaption: "Your print",
  creditsLeft: "free images left today",
  limitReached: "That was your free image for today. Pro adds 30 credits a month — or come back tomorrow.",
  notConnected:
    "Image generation is not connected yet — the site is waiting on its image API key. Nothing was charged.",
  errorGeneric: "The image could not be generated. Try again in a moment.",
  downloadLabel: "Download PNG",
  printNote: "Prints are PNG, generated at 1K and deleted from the server once delivered.",
  waitOfferText: "In a hurry?",
  waitOfferLink: "Pro generates on the priority lane — $4.90 first month",
  waitOfferHref: "/api/pay/checkout?plan=pro",
  dismissLabel: "hide",
  captchaNote: "Checking that you're a person…",
  captchaFailed: "Please complete the quick human check, then try again.",
};

const uiStrings = {
  skipToContent: "Skip to content",
  menuOpen: "Open menu",
  menuClose: "Close menu",
};

export type UiStrings = typeof uiStrings;

export function uiStringsFor(_language: string): UiStrings & { tool: ToolStrings } {
  return { ...uiStrings, tool: toolStringsEn };
}

