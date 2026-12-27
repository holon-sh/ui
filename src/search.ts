import { Icon, SearchField, element, html, shortcutLabel } from "./html.js";

export type SearchEntry = {
  title: string;
  group: string;
  text: string;
  target: string;
};
let sequence = 0;
const escape = (text: string) => String(html`${text}`);

export function createSearch({
  entries,
  label,
  onSelect,
  signal,
}: {
  entries: SearchEntry[];
  label: string;
  onSelect: (entry: SearchEntry) => void;
  signal: AbortSignal;
}) {
  if (signal.aborted)
    throw new DOMException("Search was aborted", "AbortError");
  const template = document.createElement("template");
  template.innerHTML = String(
    html`<button
      type="button"
      class="search-trigger"
      aria-label="${label}"
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
    >
      ${Icon({ name: "search" })}<span>${label}</span>
      <kbd>${shortcutLabel("k")}</kbd>
    </button>`,
  );
  const trigger = template.content.firstElementChild as HTMLButtonElement;
  const mobile = trigger.cloneNode(true) as HTMLButtonElement;
  mobile.classList.add("search-mobile");
  const dialog = document.createElement("dialog");
  dialog.className = "search-dialog";
  dialog.setAttribute("aria-label", label);
  const resultId = `holon-search-results-${++sequence}`;
  dialog.innerHTML = String(
    html`${SearchField({
        label,
        placeholder: "Search",
        role: "combobox",
        "aria-autocomplete": "list",
        "aria-expanded": "false",
        "aria-controls": resultId,
        autoComplete: "off",
        spellcheck: "false",
        maxLength: 200,
        children: element(
          "button",
          { type: "button", "aria-label": "Close search" },
          "esc",
        ),
      })}
      <div class="search-panel" hidden>
        <p class="search-status" role="status"></p>
        <ul
          class="search-results"
          id="${resultId}"
          role="listbox"
          aria-label="Search results"
        ></ul>
      </div>`,
  );
  document.body.append(dialog);
  const field = dialog.querySelector<HTMLElement>(".search-field")!;
  const input = dialog.querySelector("input")!;
  const panel = dialog.querySelector<HTMLElement>(".search-panel")!;
  const results = dialog.querySelector<HTMLUListElement>("ul")!;
  const status = dialog.querySelector<HTMLElement>(".search-status")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let matches: SearchEntry[] = [];
  let active = 0;
  let opener = trigger;
  let wantedOpen = false;
  let transition: ViewTransition | undefined;
  let pending = Promise.resolve();

  function expanded(opening: boolean, restoreFocus = true) {
    wantedOpen = opening;
    transition?.skipTransition();
    pending = pending.then(async () => {
      if (signal.aborted || opening !== wantedOpen || opening === dialog.open)
        return;
      const source = opening ? opener : field;
      const target = opening ? field : opener;
      source.style.viewTransitionName = "holon-search";
      const update = () => {
        if (signal.aborted) return;
        source.style.viewTransitionName = "";
        target.style.viewTransitionName = "holon-search";
        document.body.classList.toggle("search-is-open", opening);
        opener.style.visibility = opening ? "hidden" : "";
        if (opening) {
          dialog.showModal();
          input.focus({ preventScroll: true });
          input.select();
        } else {
          dialog.close();
          if (restoreFocus) opener.focus({ preventScroll: true });
        }
      };
      if (document.startViewTransition && !motion.matches) {
        transition = document.startViewTransition(update);
        void transition.ready.catch(() => {});
        await transition.finished.catch(() => {});
        transition = undefined;
      } else update();
      source.style.viewTransitionName = "";
      target.style.viewTransitionName = "";
    });
    return pending;
  }

  function select(index: number) {
    active = index;
    input.setAttribute("aria-expanded", String(matches.length > 0));
    input.removeAttribute("aria-activedescendant");
    for (const [position, result] of Array.from(results.children).entries()) {
      result.setAttribute("aria-selected", String(position === active));
      if (position === active) {
        input.setAttribute("aria-activedescendant", result.id);
        result.scrollIntoView({ block: "nearest" });
      }
    }
  }

  function search() {
    const query = input.value.trim().toLowerCase();
    const words = query.split(/\s+/).filter(Boolean);
    matches = words.length
      ? entries
          .map((entry) => {
            const title = entry.title.toLowerCase();
            const group = entry.group.toLowerCase();
            const text = `${title} ${group} ${entry.text.toLowerCase()}`;
            const score = words.every((word) => text.includes(word))
              ? (title.includes(query) ? 30 : 0) +
                words.reduce(
                  (sum, word) =>
                    sum +
                    (title.includes(word) ? 10 : group.includes(word) ? 5 : 1),
                  0,
                )
              : 0;
            return { entry, score };
          })
          .filter(({ score }) => score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 12)
          .map(({ entry }) => entry)
      : [];
    const pattern = words.length
      ? new RegExp(
          words
            .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
            .join("|"),
          "gi",
        )
      : undefined;
    const marked = (text: string) => {
      if (!pattern) return escape(text);
      let start = 0;
      let html = "";
      for (const match of text.matchAll(pattern)) {
        html +=
          escape(text.slice(start, match.index)) +
          `<mark>${escape(match[0])}</mark>`;
        start = match.index + match[0].length;
      }
      return html + escape(text.slice(start));
    };
    const [firstWord = ""] = words;
    results.innerHTML = matches
      .map((entry, i) => {
        const matchAt = entry.text.toLowerCase().indexOf(firstWord);
        const start = Math.max(0, matchAt - 45);
        const excerpt =
          (start ? "…" : "") +
          entry.text.slice(start, start + 160) +
          (entry.text.length > start + 160 ? "…" : "");
        return `<li id="${resultId}-${i}" role="option" aria-selected="false" data-index="${i}"><span class="search-group">${marked(entry.group)}</span><strong>${marked(entry.title)}</strong><span class="search-excerpt">${marked(excerpt)}</span></li>`;
      })
      .join("");
    panel.hidden = !query;
    status.textContent = query
      ? matches.length
        ? `${matches.length} results`
        : "No results found."
      : "";
    select(0);
  }

  async function choose(position: number) {
    const entry = matches[position];
    if (!entry) return;
    await expanded(false, false);
    if (signal.aborted) return;
    onSelect(entry);
  }

  for (const button of [trigger, mobile])
    button.addEventListener(
      "click",
      () => {
        opener = button;
        void expanded(true);
      },
      { signal },
    );
  input.addEventListener("input", search, { signal });
  dialog.addEventListener(
    "keydown",
    (event) => {
      if (event.isComposing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        void expanded(false);
        return;
      }
      if (["ArrowDown", "ArrowUp"].includes(event.key) && matches.length) {
        event.preventDefault();
        select(
          (active + (event.key === "ArrowDown" ? 1 : -1) + matches.length) %
            matches.length,
        );
      } else if (event.key === "Enter" && event.target === input) {
        event.preventDefault();
        void choose(active);
      }
    },
    { signal },
  );
  results.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const result = event.target.closest("[data-index]");
      if (result) void choose(Number(result.getAttribute("data-index")));
    },
    { signal },
  );
  dialog
    .querySelector("button")!
    .addEventListener("click", () => void expanded(false), { signal });
  dialog.addEventListener(
    "cancel",
    (event) => {
      event.preventDefault();
      void expanded(false);
    },
    { signal },
  );
  dialog.addEventListener(
    "click",
    (event) => {
      if (event.target === dialog) void expanded(false);
    },
    { signal },
  );
  const shortcut = (event: KeyboardEvent) => {
    if (
      !(event.metaKey || event.ctrlKey) ||
      event.key.toLowerCase() !== "k" ||
      event.isComposing ||
      event.defaultPrevented
    )
      return;
    if (!dialog.open && document.querySelector(':modal, [aria-modal="true"]'))
      return;
    event.preventDefault();
    event.stopPropagation();
    if (!wantedOpen) opener = trigger.checkVisibility() ? trigger : mobile;
    void expanded(!wantedOpen);
  };
  document.addEventListener("keydown", shortcut, { signal });
  motion.addEventListener(
    "change",
    () => {
      if (motion.matches) transition?.skipTransition();
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      transition?.skipTransition();
      dialog.close();
      dialog.remove();
      trigger.remove();
      mobile.remove();
      document.body.classList.remove("search-is-open");
    },
    { once: true },
  );
  return { trigger, mobile, dialog };
}
