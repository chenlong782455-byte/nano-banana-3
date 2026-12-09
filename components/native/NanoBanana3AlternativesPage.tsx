// /nano-banana-3-alternatives/ — alternatives comparison article.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function NanoBanana3AlternativesPage({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="article" />;
}
