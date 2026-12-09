// Legal pages share one prose skeleton (they are one kind of page: policy text, no tool).
import ContentPage from "./ContentPage";

type Json = Record<string, unknown>;

export default function LegalPage({ content, config }: { content: Json; config: unknown }) {
  return <ContentPage content={content} config={config} variant="legal" />;
}
