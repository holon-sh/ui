import assert from "node:assert/strict";
import { test } from "node:test";
import { marks } from "@holon-sh/design";
import { Button, Card, Mark, element, html } from "@holon-sh/design/html";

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
  const { createSpring } = await import("@holon-sh/design/springs");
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
    const paint = (value) => (shown = value);
    // Given a farther target while it moves, it keeps its speed and gains on
    // one that wasn't
    const steady = createSpring(0, tuning, paint);
    steady.to(1);
    run(6);
    const reached = shown;
    steady.stop();
    const moved = createSpring(0, tuning, paint);
    moved.to(1);
    run(5);
    moved.to(1.1);
    run(1);
    assert.ok(shown > reached);
    run(600);
    assert.equal(shown, 1.1);

    const spring = createSpring(0, tuning, paint);
    spring.to(1);
    run(5);
    assert.ok(shown > 0 && shown < 1.5);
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
