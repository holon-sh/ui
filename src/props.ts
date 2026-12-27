import type { IconName } from "./index.js";

type Size = "display" | "small" | "compact";
type ButtonLook = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "compact";
};
type Density = { density?: "compact" };
type Heading<T, N> = { title: T; description?: T; children?: N };

/** The components that can be called without props */
export type Bare = "Wordmark" | "PageHeader" | "Avatar" | "Spinner";

/**
 * Every shared component's own props, and the HTML element that takes the rest
 * of them. `N` is what a component accepts as content: React nodes or markup.
 */
export interface Table<N> {
  Button: ["button", ButtonLook & { children?: N }];
  IconButton: [
    "button",
    ButtonLook & { icon?: IconName; label: string; children?: N },
  ];
  Wordmark: ["a", { brand?: string; href?: string; size?: Size }];
  /** Turns at the size of the text beside it, which says what is happening */
  Spinner: ["span", {}];
  Bar: [
    "nav",
    {
      href?: string;
      label?: string;
      items: { label: string; href: string; current?: boolean }[];
      children?: N;
    },
  ];
  PageHeader: [
    "header",
    {
      brand?: string;
      href?: string;
      size?: Size;
      centered?: boolean;
      appearance?: boolean;
      children?: N;
    },
  ];
  PageHeading: ["div", Heading<string, N>];
  Field: ["label", { label?: N; hint?: string; children?: N }];
  Input: ["input", Density];
  Textarea: ["textarea", Density & { children?: N }];
  Select: ["select", Density & { children?: N }];
  FormFields: ["fieldset", { children?: N }];
  Card: [
    "div",
    {
      as?: "div" | "section";
      variant?: "surface" | "outline" | "raised";
      children?: N;
    },
  ];
  Disclosure: ["details", { summary: N; meta?: N; children?: N }];
  SettingRow: ["section", Heading<string, N>];
  Status: ["span", { tone?: "ready" | "attention" | "error"; children?: N }];
  Notice: ["div", { as?: "div" | "section"; children?: N }];
  CardGrid: ["ul", { children?: N }];
  ChoiceCard: [
    "button",
    {
      title: N;
      icon?: N;
      status?: N;
      meta?: N;
      description?: N;
      pressed?: boolean;
    },
  ];
  Avatar: [null, { variant?: "profile" | "organization"; src?: string }];
  SidebarNavigation: [
    null,
    {
      label?: string;
      items: { label: string; href: string; current?: boolean }[];
    },
  ];
  AppShell: [
    null,
    {
      identity: N;
      navigation?: N;
      sidebar?: N;
      actions?: N;
      notice?: N;
      contentKey?: string;
      children?: N;
      className?: string;
    },
  ];
  /** `children`, if given, is the value with its syntax marked up */
  CodeBlock: [
    "div",
    { value: string; label?: string; inline?: boolean; children?: N },
  ];
  SearchField: [
    "input",
    Density & { label: string; shortcut?: string; children?: N },
  ];
  PanelHeader: ["div", { title: N; description?: N; actions?: N }];
  DataList: ["ul", { children?: N }];
  DataRow: ["li", Heading<N, N> & { leading?: N; meta?: N; actions?: N }];
  Metric: ["div", { label: N; value: N; detail?: N }];
  EmptyState: ["div", Heading<string, N>];
}
