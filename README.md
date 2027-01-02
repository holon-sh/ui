# Holon Design

Holon's design system: React and HTML components, design tokens, fonts and
marks. See every part live in the [style guide](https://holonlabs.ai/style/).

## Install

```sh
npm install @holon-sh/design
```

The React components also need `react`, `react-dom`, `@ui-sdk/react` and
`@ui-sdk/core`. The HTML ones need nothing else.

## React

```tsx
import "@holon-sh/design/styles.css";
import {
  Card,
  DataList,
  DataRow,
  PanelHeader,
  Status,
} from "@holon-sh/design/react";

<Card variant="raised">
  <PanelHeader title="Applications" description="Development" />
  <DataList>
    <DataRow title="website" meta={<Status tone="ready">Ready</Status>} />
  </DataList>
</Card>;
```

Menus, tabs, segmented controls, switches, pagination, trees and waterfalls come
from [UI SDK](https://ui-sdk.dev). Compose its parts directly; `styles.css` styles
them through their `data-slot` attributes. A page with a Content Security Policy
adds `<meta property="csp-nonce" />` to its `<head>`, so that UI SDK loads its
base styles as constructed style sheets.

## HTML

`@holon-sh/design/html` renders the same components to markup, on a server or in a
page without React. It escapes every value that isn't `Markup`, and its
components refuse event handler attributes. In an `html` template of your own,
quote the attributes that hold a value, and keep values out of event handlers.

```js
import { Button, PageHeading, html } from "@holon-sh/design/html";

const page = html`<main>
  ${PageHeading({ title: "Example", description: "One clear next step." })}
  ${Button({ type: "submit", children: "Continue" })}
</main>`;
response.end(String(page));
```

## Entry points

| Import                        | Contents                                                      |
| ----------------------------- | ------------------------------------------------------------- |
| `@holon-sh/design`            | `icons`, `marks` and the light and dark appearance            |
| `@holon-sh/design/styles.css` | Tokens, fonts and every component's styles. Import it once    |
| `@holon-sh/design/react`      | React components                                              |
| `@holon-sh/design/panels`     | `ResizableAppShell` and `ResizableSheet`, for React           |
| `@holon-sh/design/html`       | The components as escaped markup                              |
| `@holon-sh/design/bar`        | `mountBar` opens and closes a `Bar`                           |
| `@holon-sh/design/code`       | `setupCodeBlocks` makes the copy buttons of code blocks work  |
| `@holon-sh/design/search`     | `createSearch`, a ⌘K search over entries you give it          |
| `@holon-sh/design/springs`    | `createSpring` and `addPress`                                 |
| `@holon-sh/design/tabs`       | `createTabs` turns a page's headings into tabs, without React |
| `@holon-sh/design/runtime.js` | The appearance as a classic script, to run before first paint |

`styles.css` styles the whole page, not only the components: it sets the
background, type and links, and `box-sizing` everywhere.

### Appearance

Light or dark follows the device until the reader chooses. `AppearanceToggle`
switches between the two, and `AppearancePicker` can also return to the device's
choice. A page without React loads `runtime.js` and renders `AppearanceToggle`
from `@holon-sh/design/html`. A page embedded in a host passes the host's theme to
`setSystemAppearance`.

### Go

The module `github.com/holon-sh/ui` holds the same styles, with the fonts inlined,
and the runtime script, for pages rendered by a Go server:

```go
import "github.com/holon-sh/ui"

page.Style, page.Script = template.CSS(ui.Stylesheet), template.JS(ui.Script)
```

## Brand

The page is grey paper with ink on it. Headings, the reading voice and large
numbers are set in Libre Caslon Text, everything else in Roboto Mono. Blue is for
focus, selection and progress, and status colors only mark state.

Use the role tokens rather than the palette: `--paper`, `--surface`, `--raised`
and `--field` for grounds; `--ink`, `--prose`, `--muted` and `--faint` for text;
`--fill`, `--track`, `--knob`, `--hover` and `--line` for controls. Type comes as
font shorthands, from `--type-display` down to `--type-small`, as in
`font: var(--type-title)`.

A `Card` has three materials: `surface` sits in the page, `raised` is glass for the
one thing on a screen that matters most, and `outline` is only a boundary.

## Development

```sh
pnpm install
pnpm dev
```

This opens the style guide, in `brand`, on the package's source. The checks:

```sh
pnpm format:check
pnpm check
pnpm test
pnpm exec playwright install chromium
pnpm test:browser
go test ./...
```

A push to `main` runs them and then deploys the style guide. To publish to npm too,
run the UI workflow on `main` by hand.

## License

[Apache 2.0](LICENSE). Libre Caslon Text and Roboto Mono are under the
[SIL Open Font License](assets/fonts/OFL.txt). The Apache license doesn't cover the use
of Holon's names and marks.
