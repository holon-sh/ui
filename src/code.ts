const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Some embedded browsers refuse the clipboard API but still take the older
// copy command. The handler supplies the text, as the selection would leave
// out what isn't rendered, such as a code line's indent.
function copyByCommand(code: Element, text: string) {
  const selection = getSelection();
  const ranges = selection
    ? Array.from({ length: selection.rangeCount }, (_, index) =>
        selection.getRangeAt(index),
      )
    : [];
  let supplied = false;
  const supply = (event: ClipboardEvent) => {
    if (!event.clipboardData) return;
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
    event.stopImmediatePropagation();
    supplied = true;
  };
  document.addEventListener("copy", supply, { capture: true });
  try {
    // Some browsers copy only when something is selected
    selection?.selectAllChildren(code);
    return document.execCommand("copy") && supplied;
  } finally {
    document.removeEventListener("copy", supply, { capture: true });
    selection?.removeAllRanges();
    for (const range of ranges) selection?.addRange(range);
  }
}

async function copy(code: Element) {
  const text = code.textContent ?? "";
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    if (!copyByCommand(code, text)) throw error;
  }
}

/** Code blocks' copy buttons: the block bounces and the button shows a check mark */
export function setupCodeBlocks(container: HTMLElement, signal: AbortSignal) {
  const resets = new Map<HTMLButtonElement, ReturnType<typeof setTimeout>>();
  signal.addEventListener(
    "abort",
    () => {
      for (const timer of resets.values()) clearTimeout(timer);
      resets.clear();
    },
    { once: true },
  );
  container.addEventListener(
    "click",
    async (event) => {
      if (!(event.target instanceof Element)) return;
      const button =
        event.target.closest<HTMLButtonElement>("button.copy-code");
      const block = button?.parentElement;
      const code = block?.querySelector("code");
      if (!button || button.disabled || !block || !code) return;
      const label = button.dataset.copyLabel ?? "Copy code";
      clearTimeout(resets.get(button));
      try {
        await copy(code);
        if (signal.aborted) return;
        button.dataset.copied = "true";
        button.setAttribute("aria-label", "Copied");
        button.title = "Copied";
        if (!reducedMotion.matches) {
          for (const animation of block.getAnimations()) animation.cancel();
          block.animate(
            [
              { transform: "scale(1)" },
              { transform: "scale(0.985)", offset: 0.25 },
              { transform: "scale(1)" },
            ],
            { duration: 320, easing: "ease-out" },
          );
        }
      } catch {
        if (signal.aborted) return;
        delete button.dataset.copied;
        button.setAttribute("aria-label", "Could not copy");
        button.title = "Could not copy. Select the text to copy it manually.";
      }
      resets.set(
        button,
        setTimeout(() => {
          resets.delete(button);
          delete button.dataset.copied;
          button.setAttribute("aria-label", label);
          button.title = label;
        }, 2000),
      );
    },
    { signal },
  );
}
