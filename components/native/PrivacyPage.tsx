// /privacy/ — the privacy policy.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function PrivacyPage({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="legal" />;
}
