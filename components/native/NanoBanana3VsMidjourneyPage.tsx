// /nano-banana-3-vs-midjourney/ — head-to-head comparison against Midjourney.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function NanoBanana3VsMidjourneyPage({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="comparison" />;
}
