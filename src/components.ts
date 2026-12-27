import { marks } from "./marks.js";
import type { Table } from "./props.js";

export type Attributes = Record<string, unknown>;
type Content<N> =
  N | string | number | boolean | null | undefined | Content<N>[];

const classes = (...values: unknown[]) => values.filter(Boolean).join(" ");

export function shortcutLabel(key: string) {
  const platform =
    typeof navigator === "undefined"
      ? ""
      : ((navigator as { userAgentData?: { platform?: string } }).userAgentData
          ?.platform ?? navigator.platform);
  return /mac|iphone|ipad|ipod/i.test(platform)
    ? `⌘${key.toUpperCase()}`
    : `⌃${key.toUpperCase()}`;
}

/**
 * The components React and HTML share. `h` creates an element of either, and
 * the primitives are the parts each draws in its own way.
 */
export function createComponents<N, E extends N>(
  h: (
    tag: string | ((props: any) => E),
    props: Attributes | null,
    ...children: Content<N>[]
  ) => E,
  {
    Icon,
    Mark,
    AppearanceToggle,
  }: Record<"Icon" | "Mark" | "AppearanceToggle", (props: any) => E>,
) {
  type P<K extends keyof Table<N>> = Table<N>[K][1] & Attributes;
  const Button = ({
    variant = "primary",
    size,
    className,
    children,
    ...props
  }: P<"Button">) =>
    h(
      "button",
      {
        type: "button",
        ...props,
        className: classes(
          "holon-button",
          variant !== "primary" && variant,
          size && `holon-button-${size}`,
          className,
        ),
      },
      children,
    );
  const IconButton = ({
    icon,
    label,
    children,
    className,
    ...props
  }: P<"IconButton">) =>
    h(
      Button,
      {
        ...props,
        "aria-label": label,
        className: classes("holon-icon-button", className),
      },
      icon && h(Icon, { name: icon }),
      children,
    );
  // A brand with a drawn mark is drawn; any other name is set in Caslon
  const Wordmark = ({
    brand = "Holon",
    href = "/",
    size = "display",
    className,
    ...props
  }: P<"Wordmark"> = {}) => {
    const drawn = Object.hasOwn(marks, brand);
    return h(
      "a",
      {
        href,
        "aria-label": drawn ? brand : undefined,
        ...props,
        className: classes("wordmark", `holon-wordmark-${size}`, className),
      },
      drawn ? h(Mark, { name: brand }) : brand,
    );
  };
  const Spinner = ({ className, ...props }: P<"Spinner"> = {}) =>
    h("span", {
      "aria-hidden": true,
      ...props,
      className: classes("holon-spinner", className),
    });
  const Bar = ({
    href = "/",
    label = "Site",
    items,
    className,
    children,
    ...props
  }: P<"Bar">) =>
    h(
      "nav",
      {
        ...props,
        className: classes("holon-bar", className),
        "aria-label": label,
      },
      h(
        "div",
        { className: "holon-bar-pill" },
        h(Wordmark, {
          brand: "Holon Labs",
          href,
          "aria-label": "Holon Labs home",
        }),
        h(
          "button",
          {
            type: "button",
            className: "holon-bar-toggle",
            "aria-expanded": "false",
            "aria-label": "Menu",
          },
          h(Icon, { name: "plus" }),
        ),
      ),
      h(
        "div",
        { className: "holon-bar-panel" },
        items.map(({ label, href, current }) =>
          h(
            "a",
            {
              key: href,
              href,
              className: "holon-bar-link",
              "aria-current": current ? "true" : undefined,
            },
            label,
          ),
        ),
        children,
      ),
    );
  const PageHeader = ({
    brand = "Holon",
    href = "/",
    size = "display",
    centered = false,
    appearance = true,
    children,
    className,
    ...props
  }: P<"PageHeader"> = {}) =>
    h(
      "header",
      {
        ...props,
        className: classes(
          "holon-page-header",
          centered && "centered",
          className,
        ),
      },
      h(Wordmark, { brand, href, size }),
      appearance && h(AppearanceToggle, null),
      children,
    );
  const PageHeading = ({
    title,
    description,
    id,
    children,
    className,
    ...props
  }: P<"PageHeading">) =>
    h(
      "div",
      { ...props, className: classes("holon-page-heading", className) },
      h("h1", { id }, title),
      description && h("p", null, description),
      children,
    );
  const Field = ({ label, hint, children, className, ...props }: P<"Field">) =>
    h(
      "label",
      { ...props, className: classes("holon-field", className) },
      label,
      children,
      hint && h("span", { className: "holon-field-hint" }, hint),
    );
  const fieldControl = (
    tag: string,
    { density, className, children, ...props }: Attributes & { children?: N },
  ) =>
    h(
      tag,
      {
        ...props,
        className: classes(
          "holon-input",
          density === "compact" && "holon-input-compact",
          className,
        ),
      },
      children,
    );
  const Input = (props: P<"Input">) => fieldControl("input", props);
  const Textarea = (props: P<"Textarea">) => fieldControl("textarea", props);
  const Select = (props: P<"Select">) => fieldControl("select", props);
  const SearchField = ({
    label,
    density,
    shortcut,
    className,
    children,
    ...props
  }: P<"SearchField">) =>
    h(
      "div",
      {
        className: classes(
          "search-field",
          density === "compact" && "search-field-compact",
          className,
        ),
      },
      h(Icon, { name: "search" }),
      h("input", {
        ...props,
        type: "search",
        "aria-label": label,
        "aria-keyshortcuts": shortcut
          ? `Meta+${shortcut.toUpperCase()} Control+${shortcut.toUpperCase()}`
          : undefined,
      }),
      children,
      shortcut && h("kbd", { "aria-hidden": true }, shortcutLabel(shortcut)),
    );
  const FormFields = ({ className, children, ...props }: P<"FormFields">) =>
    h(
      "fieldset",
      { ...props, className: classes("holon-form-fields", className) },
      children,
    );
  const Card = ({
    as = "div",
    variant = "surface",
    className,
    children,
    ...props
  }: P<"Card">) =>
    h(
      as,
      { ...props, className: classes("holon-card", variant, className) },
      children,
    );
  const PanelHeader = ({
    title,
    description,
    actions,
    className,
    ...props
  }: P<"PanelHeader">) =>
    h(
      "div",
      { ...props, className: classes("holon-panel-header", className) },
      h(
        "div",
        { className: "holon-panel-heading" },
        h("h2", null, title),
        description && h("p", null, description),
      ),
      actions && h("div", { className: "holon-panel-actions" }, actions),
    );
  const DataList = ({ className, children, ...props }: P<"DataList">) =>
    h(
      "ul",
      {
        role: "list",
        ...props,
        className: classes("holon-data-list", className),
      },
      children,
    );
  const DataRow = ({
    title,
    description,
    leading,
    meta,
    actions,
    className,
    children,
    ...props
  }: P<"DataRow">) =>
    h(
      "li",
      { ...props, className: classes("holon-data-row", className) },
      leading && h("div", { className: "holon-data-leading" }, leading),
      h(
        "div",
        { className: "holon-data-content" },
        h("div", { className: "holon-data-title" }, title),
        description &&
          h("div", { className: "holon-data-description" }, description),
        children,
      ),
      meta != null && h("div", { className: "holon-data-meta" }, meta),
      actions && h("div", { className: "holon-data-actions" }, actions),
    );
  const Metric = ({ label, value, detail, className, ...props }: P<"Metric">) =>
    h(
      "div",
      { ...props, className: classes("holon-metric", className) },
      h("div", { className: "holon-metric-label" }, label),
      h("div", { className: "holon-metric-value" }, value),
      detail && h("div", { className: "holon-metric-detail" }, detail),
    );
  const EmptyState = ({
    title,
    description,
    children,
    className,
    ...props
  }: P<"EmptyState">) =>
    h(
      "div",
      { ...props, className: classes("holon-empty-state", className) },
      h("strong", null, title),
      description && h("p", null, description),
      children,
    );
  const Disclosure = ({
    summary,
    meta,
    className,
    children,
    ...props
  }: P<"Disclosure">) =>
    h(
      "details",
      { ...props, className: classes("holon-disclosure", className) },
      h(
        "summary",
        null,
        h(
          "span",
          { className: "holon-disclosure-summary" },
          h("span", { className: "holon-disclosure-label" }, summary),
          meta != null &&
            h("span", { className: "holon-disclosure-meta" }, meta),
        ),
      ),
      children,
    );
  const SettingRow = ({
    title,
    description,
    id,
    children,
    className,
    ...props
  }: P<"SettingRow">) =>
    h(
      Card,
      {
        as: "section",
        ...props,
        className: classes("holon-setting-row", className),
        "aria-labelledby": id,
      },
      h(
        "div",
        null,
        h("h2", { id }, title),
        description && h("p", null, description),
      ),
      children,
    );
  const Status = ({ tone, className, children, ...props }: P<"Status">) =>
    h(
      "span",
      { ...props, className: classes("holon-status", tone, className) },
      children,
    );
  const Notice = ({ as = "div", className, children, ...props }: P<"Notice">) =>
    h(
      as,
      { ...props, className: classes("holon-notice", className) },
      children,
    );
  const CardGrid = ({ className, children, ...props }: P<"CardGrid">) =>
    h(
      "ul",
      { ...props, className: classes("holon-card-grid", className) },
      children,
    );
  const ChoiceCard = ({
    title,
    icon,
    status,
    meta,
    description,
    pressed = false,
    className,
    ...props
  }: P<"ChoiceCard">) =>
    h(
      "li",
      { className: "holon-choice" },
      h(
        "button",
        {
          type: "button",
          ...props,
          "aria-pressed": pressed,
          className: classes("holon-choice-card", className),
        },
        h(
          "span",
          { className: "holon-choice-card-heading" },
          icon &&
            h(
              "span",
              { className: "holon-choice-card-icon", "aria-hidden": "true" },
              icon,
            ),
          h("strong", null, title),
          status,
        ),
        meta && h("span", { className: "holon-choice-card-meta" }, meta),
        description &&
          h(
            "span",
            { className: "holon-choice-card-description" },
            description,
          ),
      ),
    );
  const Avatar = ({ variant = "profile", src }: P<"Avatar"> = {}) =>
    src
      ? h("img", {
          className: `holon-avatar ${variant}`,
          src,
          alt: "",
          "aria-hidden": true,
        })
      : h("span", {
          className: `holon-avatar ${variant}`,
          "aria-hidden": true,
        });
  const SidebarNavigation = ({
    label = "Navigation",
    items,
  }: P<"SidebarNavigation">) =>
    h(
      "nav",
      { className: "holon-sidebar-navigation", "aria-label": label },
      items.map(({ label, href, current }) =>
        h(
          "a",
          { key: href, href, "aria-current": current ? "page" : undefined },
          label,
        ),
      ),
    );
  const AppShell = ({
    identity,
    navigation,
    sidebar,
    actions,
    notice,
    contentKey,
    children,
    className = "",
  }: P<"AppShell">) =>
    h(
      "div",
      { className: `holon-app-shell ${className}` },
      h(
        "header",
        { className: "holon-app-header" },
        h("div", { className: "holon-app-identity" }, identity, navigation),
        actions,
      ),
      notice,
      h(
        "main",
        {
          className: classes("holon-app-main", sidebar && "with-sidebar"),
          key: contentKey,
        },
        sidebar
          ? [
              h(
                "aside",
                { key: "sidebar", className: "holon-app-sidebar" },
                sidebar,
              ),
              h(
                "div",
                { key: "content", className: "holon-app-content" },
                children,
              ),
            ]
          : children,
      ),
    );
  const CodeBlock = ({
    value,
    label = "Copy code",
    inline = false,
    className,
    children,
    ...props
  }: P<"CodeBlock">) =>
    h(
      "div",
      {
        ...props,
        className: classes(
          "holon-code-block",
          inline && "holon-code-inline",
          className,
        ),
      },
      h("pre", null, h("code", null, children ?? value)),
      h(
        "button",
        {
          className: "copy-code",
          type: "button",
          "aria-label": label,
          "data-copy-label": label,
          title: label,
        },
        h("span", { className: "copy-icon" }, h(Icon, { name: "copy" })),
        h("span", { className: "copied-icon" }, h(Icon, { name: "check" })),
      ),
    );
  return {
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
  };
}
