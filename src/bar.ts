export type BarPanel = {
  open(): void;
  close(): void;
};

/**
 * A `Bar`'s panel: hovering the button pulls it down, and it stays while the
 * pointer is anywhere on the bar or the panel. A click and the keyboard open
 * and close it too. The page can open or close it as well, for example when it
 * changes what it shows without a click.
 */
export function mountBar(bar: HTMLElement, signal: AbortSignal): BarPanel {
  const toggle = bar.querySelector<HTMLButtonElement>(".holon-bar-toggle")!;
  const panel = bar.querySelector<HTMLElement>(".holon-bar-panel")!;
  const hover = matchMedia("(hover: hover)");
  const listen = { signal };
  let open = false;
  let closing: ReturnType<typeof setTimeout> | undefined;
  // A click that lands just after the pointer opened the panel keeps it open
  let hoverOpenedAt = -Infinity;

  function set(next: boolean) {
    clearTimeout(closing);
    if (next === open) return;
    open = next;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Menu");
  }

  toggle.addEventListener(
    "pointerenter",
    (event) => {
      if (event.pointerType !== "mouse" || !hover.matches) return;
      if (!open) hoverOpenedAt = performance.now();
      set(true);
    },
    listen,
  );
  // Coming back before the panel closes keeps it open
  bar.addEventListener("pointerenter", () => clearTimeout(closing), listen);
  bar.addEventListener(
    "pointerleave",
    (event) => {
      if (event.pointerType !== "mouse" || bar.contains(document.activeElement))
        return;
      closing = setTimeout(() => set(false), 180);
    },
    listen,
  );
  toggle.addEventListener(
    "click",
    () => set(!open || performance.now() - hoverOpenedAt < 500),
    listen,
  );
  panel.addEventListener(
    "click",
    (event) => {
      if (event.target instanceof Element && event.target.closest("a"))
        set(false);
    },
    listen,
  );
  bar.addEventListener(
    "focusout",
    (event) => {
      if (!bar.contains(event.relatedTarget as Node | null)) set(false);
    },
    listen,
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !open) return;
      set(false);
      toggle.focus();
    },
    listen,
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!bar.contains(event.target as Node)) set(false);
    },
    listen,
  );
  signal.addEventListener("abort", () => clearTimeout(closing), { once: true });
  return { open: () => set(true), close: () => set(false) };
}
