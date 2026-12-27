import hljs from "highlight.js/lib/core";
import css from "highlight.js/lib/languages/css";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import { CodeBlock } from "@holon-sh/ui/react";

hljs.registerLanguage("css", css);
hljs.registerLanguage("tsx", typescript);
hljs.registerLanguage("xml", xml);

export function Code({ value, language = "tsx" }: CodeProps) {
  return (
    <CodeBlock value={value}>
      <span
        dangerouslySetInnerHTML={{
          __html: hljs.highlight(value, { language }).value,
        }}
      />
    </CodeBlock>
  );
}
type CodeProps = { value: string; language?: "tsx" | "css" };
