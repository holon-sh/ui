export type Tuning = readonly [stiffness: number, damping: number];

export type Spring = {
  readonly value: number;
  /** Moves to the target, carrying on at whatever speed it has */
  to(target: number, tuning?: Tuning): void;
  /** Goes straight to the value, without painting it */
  jump(value: number): void;
  stop(): void;
};

const reduced = matchMedia("(prefers-reduced-motion: reduce)");

/**
 * Where a unit mass on a damped spring is after some seconds: the exact
 * solution of x″ = −stiffness·x − damping·x′, so a late frame lands where an
 * early one would have
 */
function advance(
  [stiffness, damping]: Tuning,
  offset: number,
  velocity: number,
  seconds: number,
) {
  const decay = damping / 2;
  const square = decay * decay - stiffness;
  const rate = Math.sqrt(Math.abs(square));
  const angle = rate * seconds;
  // Above zero it creeps to rest, below it swings, and at zero it's between
  const [even, odd] =
    square > 0
      ? [Math.cosh(angle), Math.sinh(angle) / rate]
      : square < 0
        ? [Math.cos(angle), Math.sin(angle) / rate]
        : [1, seconds];
  const fade = Math.exp(-decay * seconds);
  return [
    fade * (offset * even + (velocity + decay * offset) * odd),
    fade * (velocity * even - (stiffness * offset + decay * velocity) * odd),
  ] as const;
}

export function createSpring(
  initial: number,
  tuning: Tuning,
  paint: (value: number) => void,
): Spring {
  let target = initial;
  let offset = 0;
  let velocity = 0;
  let frame = 0;
  let last = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    velocity = 0;
  }
  function tick(now: number) {
    const seconds = Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    [offset, velocity] = advance(tuning, offset, velocity, seconds);
    const settled = Math.abs(offset) < 0.001 && Math.abs(velocity) < 0.01;
    if (settled) offset = velocity = 0;
    frame = settled ? 0 : requestAnimationFrame(tick);
    // Last, since painting may move or stop the spring
    paint(target + offset);
  }

  return {
    get value() {
      return target + offset;
    },
    to(next, nextTuning = tuning) {
      tuning = nextTuning;
      offset += target - next;
      target = next;
      if (reduced.matches || document.hidden) {
        stop();
        offset = 0;
        paint(target);
      } else if (!frame) {
        // As if it began a frame ago, so that the first one already moves
        last = performance.now() - 16;
        frame = requestAnimationFrame(tick);
      }
    },
    jump(next) {
      stop();
      target = next;
      offset = 0;
    },
    stop,
  };
}

/**
 * A held button swells by a few pixels and leans a little after the pointer.
 * It swells more under a finger, which hides what it presses.
 */
export function addPress(
  root: HTMLElement,
  selector: string,
  signal: AbortSignal,
) {
  const poses = new WeakMap<HTMLElement, ReturnType<typeof createPose>>();
  root.addEventListener(
    "pointerdown",
    (down) => {
      if (!down.isPrimary || down.button !== 0 || reduced.matches) return;
      const button = (down.target as Element).closest<HTMLElement>(selector);
      if (!button?.offsetWidth) return;
      let pose = poses.get(button);
      if (!pose) poses.set(button, (pose = createPose(button)));
      const move = pose;
      const mouse = down.pointerType === "mouse";
      const scale =
        1 +
        (mouse ? 6 : 10) / Math.max(button.offsetWidth, button.offsetHeight);
      const held = new AbortController();
      const listen = { signal: held.signal };
      const lean = (from: number, to: number) =>
        Math.max(-4, Math.min(4, (to - from) / 100));

      const follow = (at: PointerEvent) => {
        if (at.pointerId !== down.pointerId) return;
        const x = lean(down.clientX, at.clientX);
        const y = lean(down.clientY, at.clientY);
        move([scale, x, y], [440, 28]);
      };
      const release = (event: Event) => {
        if (event instanceof PointerEvent && event.pointerId !== down.pointerId)
          return;
        held.abort();
        // Let go by a finger, it wobbles
        move([1, 0, 0], [240, mouse ? 24 : 12]);
      };
      window.addEventListener("pointermove", follow, listen);
      for (const type of ["pointerup", "pointercancel", "blur"])
        window.addEventListener(type, release, listen);
      signal.addEventListener("abort", release, listen);
      follow(down);
    },
    { signal },
  );
}

type Pose = [scale: number, x: number, y: number];

/** Springs a button to a pose, and leaves no styles on one at rest */
function createPose(button: HTMLElement) {
  const now: Pose = [1, 0, 0];
  const springs = now.map((start, i) =>
    createSpring(start, [240, 24], (value) => {
      now[i] = value;
      const [scale, x, y] = now;
      button.style.scale = scale === 1 ? "" : `${scale}`;
      button.style.translate = x || y ? `${x}px ${y}px` : "";
    }),
  );
  return (pose: Pose, tuning: Tuning) =>
    springs.forEach((spring, i) => spring.to(pose[i]!, tuning));
}
