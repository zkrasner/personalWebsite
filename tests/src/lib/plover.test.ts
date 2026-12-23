import { describe, expect, it } from "vitest";
import {
  BURST,
  INTRO_IDLE,
  INTRO_PAUSE_MS,
  PAUSE_MS,
  PERCH_MS,
  STRUT_PAUSE_MS,
  introStart,
  plan,
  type PloverAction,
  type PloverBounds,
} from "@/lib/plover";

const b: PloverBounds = {
  minX: 360,
  maxX: 840,
  perchX: 600,
  perchY: 64,
  perchHalf: 30,
};

/** Deterministic pseudo-random numbers (mulberry32). */
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Run the planner for many steps, tracking where the bird is. */
function simulate(seed: number, steps: number) {
  const rand = seeded(seed);
  let state = { x: introStart(b), perched: false };
  const actions: { a: PloverAction; perched: boolean; from: number }[] = [];
  for (let i = 0; i < steps; i++) {
    for (const a of plan(state, b, rand, i === 0)) {
      actions.push({ a, perched: state.perched, from: state.x });
      if (a.kind === "run") state = { ...state, x: a.to };
      if (a.kind === "hopUp") state = { x: b.perchX, perched: true };
      if (a.kind === "hopDown") state = { x: a.to, perched: false };
    }
  }
  return actions;
}

/** How long a run of actions takes at the component's speeds (110 px/s, 650 ms hop up). */
function duration(actions: PloverAction[], from: number) {
  let x = from;
  let ms = 0;
  for (const a of actions) {
    if (a.kind === "run") {
      ms += (Math.abs(a.to - x) / 110) * 1000;
      x = a.to;
    }
    if (a.kind === "pause" || a.kind === "perch") ms += a.ms;
    if (a.kind === "hopUp") ms += 650;
  }
  return ms;
}

describe("plover planner", () => {
  it.each([1, 2, 3, 4, 5])(
    "intro: a peck and a look, then up on the perch within about 4 s (seed %i)",
    (seed) => {
      const from = introStart(b);
      const a = plan({ x: from, perched: false }, b, seeded(seed), true);
      expect(a.slice(0, 2)).toEqual(INTRO_IDLE);
      expect(a.at(-1)).toEqual({ kind: "hopUp" });
      for (const p of a.slice(2).filter((x) => x.kind === "pause"))
        expect((p as { ms: number }).ms).toBeLessThanOrEqual(
          INTRO_PAUSE_MS.max,
        );
      // with the component's 0.3 s start delay: on the perch about 4 s after load
      expect(duration(a, from)).toBeLessThan(4000);
    },
  );

  it("on the perch: settles, struts within the label pecking, then hops down", () => {
    for (let seed = 10; seed < 30; seed++) {
      const a = plan({ x: b.perchX, perched: true }, b, seeded(seed));
      expect(a[0].kind).toBe("perch");
      expect(a.at(-1)?.kind).toBe("hopDown");
      const struts = a.filter((x) => x.kind === "run") as { to: number }[];
      expect(struts.length).toBeGreaterThanOrEqual(2);
      for (const s of struts)
        expect(Math.abs(s.to - b.perchX)).toBeLessThanOrEqual(b.perchHalf);
    }
  });

  it("just hopped down: wanders off rather than straight back up", () => {
    for (let seed = 10; seed < 40; seed++) {
      const a = plan({ x: b.perchX + 40, perched: false }, b, seeded(seed));
      expect(a.at(-1)?.kind).not.toBe("hopUp");
    }
  });

  it.each([3, 4, 5])("stays in range, with gentle timing (seed %i)", (seed) => {
    for (const { a, perched, from } of simulate(seed, 200)) {
      if (a.kind === "run" && !perched) {
        expect(a.to).toBeGreaterThanOrEqual(b.minX);
        expect(a.to).toBeLessThanOrEqual(b.maxX);
        expect(Math.abs(a.to - from)).toBeLessThanOrEqual(BURST.max + 1e-9);
      }
      if (a.kind === "pause") {
        const range = perched ? STRUT_PAUSE_MS : PAUSE_MS;
        expect(a.ms).toBeGreaterThanOrEqual(
          Math.min(range.min, INTRO_PAUSE_MS.min),
        );
        expect(a.ms).toBeLessThanOrEqual(range.max);
      }
      if (a.kind === "perch") {
        expect(a.ms).toBeGreaterThanOrEqual(PERCH_MS.min);
        expect(a.ms).toBeLessThanOrEqual(PERCH_MS.max);
      }
    }
  });

  it("wanders and comes back to the perch now and then", () => {
    const hops = simulate(6, 200).filter(({ a }) => a.kind === "hopUp").length;
    expect(hops).toBeGreaterThan(5);
    expect(hops).toBeLessThan(150);
  });
});
