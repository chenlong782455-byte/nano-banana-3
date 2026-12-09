// /terms/ — the terms of service.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function TermsPage({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="legal" />;
}
