export type TabTransition = {
  revision: number;
  selection?: Animation;
  content?: Animation;
  layout?: Animation;
};

export function createTabs(
  headings: HTMLElement[],
  label: string,
  signal: AbortSignal,
  transition: TabTransition,
  preference?: {
    selected?: string;
    end?: Element | null;
    onSelect: (label: string) => void;
  },
) {
  const [first] = headings;
  if (!first) return;
  const group = document.createElement("div");
  group.className = "client-tabs";
  const content = document.createElement("div");
  content.className = "client-tab-panels";
  group.append(content);
  first.before(group);
  const panels = headings.map((heading) => {
    const panel = document.createElement("div");
    panel.id = heading.id;
    panel.tabIndex = 0;
    panel.setAttribute("role", "tabpanel");
    const boundary =
      heading.tagName === "H4" ? /^(H[234]|HR)$/ : /^(H[23]|HR)$/;
    while (
      heading.nextElementSibling &&
      heading.nextElementSibling !== preference?.end &&
      !boundary.test(heading.nextElementSibling.tagName)
    ) {
      panel.append(heading.nextElementSibling);
    }
    heading.remove();
    content.append(panel);
    return { panel, label: heading.textContent ?? "" };
  });
  mountTabs(group, panels, label, signal, transition, preference);
  return group;
}

export function mountTabs(
  group: HTMLElement,
  panels: { panel: HTMLElement; label: string }[],
  label: string,
  signal: AbortSignal,
  transition: TabTransition = { revision: 0 },
  preference?: {
    selected?: string;
    selectedIndex?: number;
    onSelect: (label: string, index: number) => void;
  },
) {
  if (!panels.length) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const items = panels.map(({ panel, label }) => {
    const id = `${panel.id}-tab`;
    panel.setAttribute("aria-labelledby", id);
    return { id, label, controls: panel.id };
  });
  const control = createTabList({
    label,
    items,
    signal,
    onSelect: (index, animate) => select(index, animate),
  });
  const { list, indicator } = control;
  group.prepend(list);
  const cancelAnimations = () => {
    transition.selection?.cancel();
    transition.content?.cancel();
    transition.layout?.cancel();
  };
  const select = (index: number, animate = false) => {
    const item = panels[index];
    if (
      !item ||
      (animate &&
        control.buttons[index]?.getAttribute("aria-selected") === "true")
    )
      return;
    ++transition.revision;
    const previous = indicator.getBoundingClientRect();
    let frame = group;
    for (
      let parent = frame.parentElement?.closest<HTMLElement>(".client-tabs");
      parent;
      parent = frame.parentElement?.closest<HTMLElement>(".client-tabs")
    )
      frame = parent;
    const previousHeight = frame.getBoundingClientRect().height;
    cancelAnimations();
    control.select(index);
    panels.forEach(({ panel }, i) => {
      panel.hidden = i !== index;
      panel.inert = i !== index;
    });
    preference?.onSelect(item.label, index);
    if (!animate || motion.matches || signal.aborted) return;
    const next = indicator.getBoundingClientRect();
    const style = getComputedStyle(indicator);
    const timing = {
      duration: parseFloat(style.getPropertyValue("--duration-segment")),
      easing: style.getPropertyValue("--ease-spring"),
    };
    // Animate only this control. A document view transition snapshots unrelated
    // fixed elements (including the host's sidebar) and can make them flash.
    transition.selection = indicator.animate(
      [
        {
          transform: `translate(${previous.left - next.left}px, ${previous.top - next.top}px)`,
          width: `${previous.width}px`,
        },
        { transform: "translate(0, 0)", width: `${next.width}px` },
      ],
      timing,
    );
    transition.content = item.panel.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 120,
    });
    const nextHeight = frame.getBoundingClientRect().height;
    if (previousHeight !== nextHeight) {
      frame.dataset.resizing = "";
      transition.layout = frame.animate(
        [{ height: `${previousHeight}px` }, { height: `${nextHeight}px` }],
        timing,
      );
      const resized = frame;
      transition.layout.finished
        .catch(() => {})
        .finally(() => delete resized.dataset.resizing);
    }
  };
  const resize = new ResizeObserver(() => {
    cancelAnimations();
    control.position();
  });
  resize.observe(list);
  control.buttons.forEach((button) => resize.observe(button));
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimations();
      resize.disconnect();
    },
    { once: true },
  );
  motion.addEventListener(
    "change",
    () => {
      if (motion.matches) cancelAnimations();
    },
    { signal },
  );
  const preferred =
    preference?.selectedIndex ??
    panels.findIndex(({ label }) => label === preference?.selected);
  select(panels[preferred] ? preferred : 0);
}

export function createTabList({
  label,
  items,
  signal,
  onSelect,
}: {
  label: string;
  items: { id: string; label: string; controls?: string }[];
  signal: AbortSignal;
  onSelect: (index: number, animate: boolean) => void;
}) {
  let selected = 0;
  const list = document.createElement("div");
  list.setAttribute("role", "tablist");
  list.setAttribute("aria-label", label);
  const indicator = document.createElement("span");
  indicator.className = "client-tab-indicator";
  indicator.setAttribute("aria-hidden", "true");
  const labels = document.createElement("div");
  labels.className = "client-tab-labels";
  const buttons = items.map((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = item.id;
    button.textContent = item.label;
    button.setAttribute("role", "tab");
    if (item.controls) button.setAttribute("aria-controls", item.controls);
    button.addEventListener(
      "click",
      (event) => onSelect(index, event.isTrusted),
      { signal },
    );
    button.addEventListener(
      "keydown",
      (event) => {
        const next = {
          ArrowLeft: (index + items.length - 1) % items.length,
          ArrowRight: (index + 1) % items.length,
          Home: 0,
          End: items.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        onSelect(next, true);
        buttons[next]?.focus();
      },
      { signal },
    );
    labels.append(button);
    return button;
  });
  list.append(indicator, labels);
  const position = () => {
    const button = buttons[selected];
    if (!button) return;
    indicator.style.left = `${button.offsetLeft}px`;
    indicator.style.top = `${button.offsetTop}px`;
    indicator.style.width = `${button.offsetWidth}px`;
    indicator.style.height = `${button.offsetHeight}px`;
  };
  const select = (index: number) => {
    selected = index;
    buttons.forEach((button, i) => {
      button.setAttribute("aria-selected", String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    });
    position();
  };
  signal.addEventListener("abort", () => list.remove(), { once: true });
  return { list, indicator, labels, buttons, position, select };
}
