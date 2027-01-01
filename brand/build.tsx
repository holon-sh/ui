import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs";
import { CodeBlock } from "@holon-sh/ui/react";
import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";

hljs.registerLanguage("tsx", typescript);
hljs.registerLanguage("xml", xml);

const examples = {
  React: `import "@holon-sh/ui/styles.css";
import { Card, PanelHeader, DataList, DataRow, Status } from "@holon-sh/ui/react";

<Card variant="raised">
  <PanelHeader title="Applications" />
  <DataList>
    <DataRow title="website" meta={<Status tone="ready">Ready</Status>} />
  </DataList>
</Card>`,
  HTML: `import { Card, PanelHeader, DataList, DataRow, html } from "@holon-sh/ui/html";

Card({
  variant: "raised",
  children: html\`
    \${PanelHeader({ title: "Applications" })}
    \${DataList({ children: DataRow({ title: "website", meta: "Ready" }) })}
  \`,
});`,
  Bar: `import { mountBar } from "@holon-sh/ui/bar";
import { Bar } from "@holon-sh/ui/html";

const items = [
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog", current: true },
];
header.innerHTML = String(Bar({ items }));
mountBar(header.querySelector(".holon-bar"), signal);`,
};

export function Build() {
  return (
    <Tabs>
      <TabsList aria-label="Implementation">
        {Object.keys(examples).map((name) => (
          <TabsTab key={name} value={name}>
            {name}
          </TabsTab>
        ))}
        <TabsIndicator />
      </TabsList>
      {Object.entries(examples).map(([name, value]) => (
        <TabsPanel key={name} value={name}>
          <CodeBlock value={value}>
            <span
              dangerouslySetInnerHTML={{
                __html: hljs.highlight(value, { language: "tsx" }).value,
              }}
            />
          </CodeBlock>
        </TabsPanel>
      ))}
    </Tabs>
  );
}
