import "../assets/runtime.js";
export { marks, type MarkName } from "./marks.js";

export type Appearance = "system" | "light" | "dark";
export type ColorScheme = "light" | "dark";
export type IconName =
  | "light"
  | "dark"
  | "docs"
  | "logout"
  | "search"
  | "plus"
  | "copy"
  | "check"
  | "arrow"
  | "close"
  | "menu"
  | "identity";

type Runtime = {
  icons: Readonly<Record<IconName, string>>;
  icon(name: IconName): string;
  mountAppearance(target: HTMLElement): HTMLButtonElement;
  readAppearance(): Appearance;
  resolvedAppearance(): ColorScheme;
  applyAppearance(mode: Appearance): void;
  saveAppearance(mode: Appearance): void;
  toggleAppearance(): void;
  setSystemAppearance(mode: ColorScheme | undefined): void;
  watchAppearance(listener: (mode: ColorScheme) => void): () => void;
};

// The runtime is a classic script, so that a page can run it before it paints
export const {
  icons,
  icon,
  mountAppearance,
  readAppearance,
  resolvedAppearance,
  applyAppearance,
  saveAppearance,
  toggleAppearance,
  setSystemAppearance,
  watchAppearance,
} = (globalThis as unknown as { HolonUI: Runtime }).HolonUI;
