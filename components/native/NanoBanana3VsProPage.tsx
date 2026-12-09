// /nano-banana-3-vs-pro/ — head-to-head comparison against Nano Banana Pro.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function NanoBanana3VsProPage({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="comparison" />;
}
