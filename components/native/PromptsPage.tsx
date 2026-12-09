// /prompts/ — tested prompt templates, each item body set as a copyable block.
import type { NativeRouteProps } from "./registry";
import ContentPage from "../site/ContentPage";

export default function PromptsPage({ content, config }: NativeRouteProps) {
  return <ContentPage content={content as never} config={config} variant="article" monoItems />;
}
