import assert from "node:assert/strict";
import { test } from "node:test";
import { marks } from "@holon-sh/ui";
import { Button, Card, Mark, element, html } from "@holon-sh/ui/html";

test("markup escapes values and keeps markup", () => {
  assert.equal(
    String(html`<p title="${`"'`}">${["<b>", html`<i>&</i>`, null, 0]}</p>`),
    `<p title="&quot;&#39;">&lt;b&gt;<i>&</i>0</p>`,
  );
  assert.equal(
    String(Button({ children: "<script>", title: '"' })),
    `<button type="button" title="&quot;" class="holon-button">&lt;script&gt;</button>`,
  );
});

test("markup refuses event handlers and malformed attribute names", () => {
  assert.throws(() => Card({ onClick: "alert(1)" }), /Unsupported/);
  assert.throws(() => Card({ ONCLICK: "alert(1)" }), /Unsupported/);
  assert.throws(() => element("p", { "x onload=y": "" }), /Unsupported/);
});

test("the package's root exports the marks that Mark draws", () => {
  assert.ok(String(Mark({ name: "Holon" })).includes(marks.Holon.path));
});

test("a spring settles on its target, and one stopped or moved carries on", async () => {
  const frames = [];
  let now = 0;
  Object.assign(globalThis, {
    matchMedia: () => ({ matches: false }),
    document: { hidden: false },
    requestAnimationFrame: (frame) => frames.push(frame),
    cancelAnimationFrame: () => (frames.length = 0),
  });
  performance.now = () => now;
  const { createSpring } = await import("@holon-sh/ui/springs");
  const run = (count) => {
    while (count-- && frames.length) frames.shift()((now += 1000 / 60));
  };
  // Swinging, creeping, and the edge between them
  for (const tuning of [
    [400, 10],
    [1000, 80],
    [400, 40],
  ]) {
    let shown = 0;
    const spring = createSpring(0, tuning, (value) => (shown = value));
    spring.to(1);
    run(5);
    assert.ok(shown > 0 && shown < 1.5);
    // Given a new target mid-motion, it keeps its place and its speed
    const moving = spring.value;
    spring.to(1.5);
    assert.ok(Math.abs(spring.value - moving) < 1e-9);
    assert.equal(frames.length, 1);
    run(1);
    assert.ok(shown > moving);
    const before = shown;
    spring.stop();
    assert.equal(frames.length, 0);
    spring.to(2);
    assert.ok(Math.abs(spring.value - before) < 1e-9);
    run(600);
    assert.equal(shown, 2);
    assert.equal(frames.length, 0);
    spring.jump(0);
    assert.equal(spring.value, 0);
  }
});
