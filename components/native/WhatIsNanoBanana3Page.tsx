// /what-is-nano-banana-3/ — explainer article on the shared content renderer.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function WhatIsNanoBanana3Page({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="article" />;
}
