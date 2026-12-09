// /how-it-works/ — workflow guide on the shared content renderer.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function HowItWorksPage({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="article" />;
}
