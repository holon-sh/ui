import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@holon-sh/design/styles.css";
import { mountBar } from "@holon-sh/design/bar";
import { setupCodeBlocks } from "@holon-sh/design/code";
import { AppearanceToggle, Bar, Wordmark } from "@holon-sh/design/react";
import { addPress } from "@holon-sh/design/springs";
import { Build } from "./build";
import { Components } from "./components";
import { Foundations } from "./foundations";
import { Patterns } from "./patterns";
import { drawSand } from "./sand";
import "./styles.css";

const sections = [
  ["foundations", "Foundations", Foundations],
  ["components", "Components", Components],
  ["patterns", "Patterns", Patterns],
  ["build", "Code", Build],
] as const;

function App() {
  const bar = useRef<HTMLElement>(null);
  const sand = useRef<HTMLCanvasElement>(null);
  const [current, setCurrent] = useState(location.hash.slice(1));
  useEffect(() => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    mountBar(bar.current!, signal);
    drawSand(sand.current!);
    setupCodeBlocks(document.body, signal);
    addPress(
      document.body,
      ".holon-button, .holon-bar-toggle, .holon-bar-link",
      signal,
    );
    window.addEventListener(
      "hashchange",
      () => setCurrent(location.hash.slice(1)),
      { signal },
    );
    return () => lifetime.abort();
  }, []);
  return (
    <div className="library">
      <a className="skip-link" href="#foundations">
        Skip to content
      </a>
      <div className="library-shade" aria-hidden="true" />
      <header className="library-bar">
        <Bar
          ref={bar}
          label="Style guide"
          items={sections.map(([id, label]) => ({
            label,
            href: `#${id}`,
            current: current === id,
          }))}
        />
        <AppearanceToggle />
      </header>
      <main>
        <section className="library-intro" id="overview">
          <canvas ref={sand} aria-hidden="true" />
          <h1>Style Guide</h1>
        </section>
        {sections.map(([id, title, Content]) => (
          <section
            key={id}
            id={id}
            className="library-section"
            aria-labelledby={`${id}-title`}
          >
            <h2 id={`${id}-title`}>{title}</h2>
            <Content />
          </section>
        ))}
      </main>
      <footer className="library-footer">
        <Wordmark brand="Holon Labs" size="compact" />
        <a href="https://github.com/holon-sh/ui">Source</a>
        <a href="#overview">Back to top</a>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
