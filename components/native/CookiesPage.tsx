// /cookies/ — the cookie policy.
import type { NativeRouteProps } from "./registry";
import LegalPage from "../site/LegalPage";

export default function CookiesPage({ content, config }: NativeRouteProps) {
  return <LegalPage content={content as never} config={config} />;
}
