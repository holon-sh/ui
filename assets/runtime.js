(() => {
  const icons = {
    light:
      '<circle cx="12" cy="12" r="4"/><path d="M12 2.1v1.8m0 16.2v1.8M2.1 12h1.8m16.2 0h1.8M5 5l1.3 1.3m11.4 11.4L19 19M5 19l1.3-1.3M17.7 6.3 19 5"/>',
    dark: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
    docs: '<path d="M12 5v16 M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 1"/>',
    logout: '<path d="M9 4H4v16h5 M9 12h12 M17 8l4 4-4 4"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    plus: '<path d="M12 4v16M4 12h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    identity:
      '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  };
  const modes = ["system", "light", "dark"];
  const storageKey = "holon-appearance";
  let hostAppearance;
  const listeners = new Set();

  function icon(name) {
    if (!Object.hasOwn(icons, name)) throw new Error(`Unknown icon: ${name}`);
    return `<svg class="holon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  }
  function readAppearance() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (modes.includes(saved)) return saved;
    } catch {}
    return "system";
  }
  function resolvedAppearance() {
    const mode =
      document.documentElement.dataset.appearance ?? readAppearance();
    return mode === "system"
      ? (hostAppearance ??
          (globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"))
      : mode;
  }
  function update() {
    document.querySelectorAll("[data-holon-appearance]").forEach((button) => {
      button.classList.add("holon-appearance");
      button.setAttribute("role", "switch");
      button.setAttribute("aria-label", "Dark mode");
      button.setAttribute(
        "aria-checked",
        String(resolvedAppearance() === "dark"),
      );
      button.hidden = false;
    });
    document.documentElement.dataset.colorScheme = resolvedAppearance();
    listeners.forEach((listener) => listener(resolvedAppearance()));
  }
  function mountAppearance(target) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.holonAppearance = "";
    target.append(button);
    update();
    return button;
  }
  function applyAppearance(mode) {
    if (!modes.includes(mode)) throw new Error(`Unknown appearance: ${mode}`);
    document.documentElement.dataset.appearance = mode;
    update();
  }
  function saveAppearance(mode) {
    try {
      localStorage.setItem(storageKey, mode);
    } catch {}
    applyAppearance(mode);
  }
  // The switch picks one or the other; only the picker goes back to the system's
  function toggleAppearance() {
    saveAppearance(resolvedAppearance() === "dark" ? "light" : "dark");
  }
  function setSystemAppearance(mode) {
    hostAppearance = mode;
    update();
  }
  function watchAppearance(listener) {
    listeners.add(listener);
    listener(resolvedAppearance());
    return () => listeners.delete(listener);
  }
  globalThis.HolonUI = {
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
  };
  if (typeof document === "undefined") return;
  applyAppearance(readAppearance());
  document.addEventListener("DOMContentLoaded", update);
  document.addEventListener("click", (event) => {
    if (!event.target.closest?.("[data-holon-appearance]")) return;
    toggleAppearance();
  });
  globalThis
    .matchMedia?.("(prefers-color-scheme: dark)")
    .addEventListener("change", update);
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null)
      applyAppearance(readAppearance());
  });
})();
