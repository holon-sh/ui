import { createComponents, type Attributes } from "./components.js";
import { icon, type IconName } from "./index.js";
import { marks, type MarkName } from "./marks.js";
import type { Bare, Table } from "./props.js";
export { shortcutLabel } from "./components.js";
export type { Attributes };

export class Markup {
  constructor(readonly value: string) {}
  toString() {
    return this.value;
  }
}
export type Content =
  string | number | boolean | null | undefined | Markup | Content[];

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escape = (value: unknown) =>
  String(value).replace(/[&<>"']/g, (char) => entities[char]!);
const attributeNames: Record<string, string> = {
  className: "class",
  htmlFor: "for",
  defaultChecked: "checked",
  defaultValue: "value",
  tabIndex: "tabindex",
};
const render = (value: Content): string =>
  value == null || typeof value === "boolean"
    ? ""
    : Array.isArray(value)
      ? value.map(render).join("")
      : value instanceof Markup
        ? value.value
        : escape(value);
const voidElements = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);

/**
 * Markup whose interpolated values are escaped, unless they are markup. Quote
 * attributes that hold a value, since a space would end an unquoted one.
 */
export function html(strings: TemplateStringsArray, ...values: Content[]) {
  return new Markup(
    strings.reduce<string>(
      (text, part, i) =>
        text + part + (i < values.length ? render(values[i]) : ""),
      "",
    ),
  );
}
export function element(
  tag: string | ((props: any) => Markup),
  props?: Attributes | null,
  ...children: Content[]
): Markup {
  if (typeof tag === "function") return tag({ ...props, children });
  const attributes = Object.entries(props ?? {})
    .map(([key, value]) => {
      if (value == null || key === "key" || key === "ref" || key === "children")
        return "";
      if (key.toLowerCase().startsWith("on") || !/^[a-zA-Z][\w:-]*$/.test(key))
        throw new Error(`Unsupported HTML attribute: ${key}`);
      const name = attributeNames[key] ?? key;
      if (
        typeof value === "boolean" &&
        !name.startsWith("aria-") &&
        !name.startsWith("data-")
      )
        return value ? ` ${name}` : "";
      return ` ${name}="${escape(value)}"`;
    })
    .join("");
  return new Markup(
    `<${tag}${attributes}>${voidElements.has(tag) ? "" : `${render(children)}</${tag}>`}`,
  );
}
export const Icon = ({ name }: { name: IconName }) => new Markup(icon(name));
export const Mark = ({ name }: { name: MarkName }) =>
  new Markup(
    `<svg class="holon-mark" viewBox="${marks[name].viewBox}" fill-rule="evenodd" aria-hidden="true"><path d="${marks[name].path}"/></svg>`,
  );
/** The light and dark switch, hidden until the runtime script takes it over */
export const AppearanceToggle = (props: Attributes = {}) =>
  element("button", {
    type: "button",
    "data-holon-appearance": "",
    role: "switch",
    "aria-checked": "false",
    "aria-label": "Dark mode",
    hidden: true,
    ...props,
  });

type T = Table<Content>;
type Props<K extends keyof T> = T[K] extends [null, infer P]
  ? P
  : Attributes & T[K][1];
type Components = {
  [K in keyof T]: (
    ...props: K extends Bare ? [props?: Props<K>] : [props: Props<K>]
  ) => Markup;
};
const components: Components = createComponents<Content, Markup>(element, {
  Icon,
  Mark,
  AppearanceToggle,
});
export const {
  Button,
  IconButton,
  Wordmark,
  Bar,
  Spinner,
  PageHeader,
  PageHeading,
  Field,
  SearchField,
  FormFields,
  Card,
  PanelHeader,
  DataList,
  DataRow,
  Metric,
  EmptyState,
  Disclosure,
  SettingRow,
  Status,
  Notice,
  CardGrid,
  ChoiceCard,
  Avatar,
  SidebarNavigation,
  AppShell,
  CodeBlock,
  Input,
  Textarea,
  Select,
} = components;
