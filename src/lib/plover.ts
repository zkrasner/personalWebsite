// Plans what the hero plover does next. Pure, so the randomness can be tested.

export interface PloverBounds {
  /** Leftmost and rightmost x (bird center, px) it wanders between on the line. */
  minX: number;
  maxX: number;
  /** Center of the perch label, its top's height above the line, and how far either side of center it can strut (px). */
  perchX: number;
  perchY: number;
  perchHalf: number;
}

export type PloverAction =
  | { kind: "run"; to: number }
  | { kind: "pause"; ms: number; peck: boolean }
  | { kind: "hopUp" }
  | { kind: "perch"; ms: number }
  | { kind: "hopDown"; to: number };

export interface PloverState {
  x: number;
  perched: boolean;
}

const between = (rand: () => number, lo: number, hi: number) =>
  lo + rand() * (hi - lo);
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

export const BURST = { min: 40, max: 160 };
export const PAUSE_MS = { min: 250, max: 1400 };
/** The intro hurries: it should be on the perch about 4 s after load. */
export const INTRO_PAUSE_MS = { min: 250, max: 500 };
/** Settling on the perch before strutting about on it. */
export const PERCH_MS = { min: 500, max: 1000 };
/** Struts along the label (each a short walk then pecks). */
export const STRUTS = { min: 2, max: 5 };
export const STRUT_PAUSE_MS = { min: 500, max: 1300 };
/** Chance a wander ends back on the perch. */
export const PERCH_CHANCE = 0.3;
/** How far from the perch (px) before it may head back up. */
export const MIN_PERCH_TRIP = 100;

/** Run-stop-run to `to`: bursts of running, each followed by a pause. */
function bursts(
  from: number,
  to: number,
  rand: () => number,
  pause = PAUSE_MS,
): PloverAction[] {
  const out: PloverAction[] = [];
  let x = from;
  while (Math.abs(to - x) > 1) {
    const step = Math.min(
      Math.abs(to - x),
      between(rand, BURST.min, BURST.max),
    );
    x += Math.sign(to - x) * step;
    out.push({ kind: "run", to: x });
    out.push({
      kind: "pause",
      ms: between(rand, pause.min, pause.max),
      peck: rand() < 0.5,
    });
  }
  return out;
}

/** Where it is when the page loads: just left of the perch, inside the wander range. */
export const introStart = (b: PloverBounds) =>
  clamp(b.perchX - 70, b.minX, b.maxX);
/** Before the intro run: a peck, then a look around (about 2 s). */
export const INTRO_IDLE: PloverAction[] = [
  { kind: "pause", ms: 1100, peck: true },
  { kind: "pause", ms: 1000, peck: false },
];

/** The next stretch of behavior. `intro` heads straight for the perch, quickly. */
export function plan(
  state: PloverState,
  b: PloverBounds,
  rand: () => number = Math.random,
  intro = false,
): PloverAction[] {
  if (state.perched) {
    // settle, strut about the label pecking at it (a hint to click), then hop down
    const out: PloverAction[] = [
      { kind: "perch", ms: between(rand, PERCH_MS.min, PERCH_MS.max) },
    ];
    let x = state.x;
    const n = Math.round(between(rand, STRUTS.min, STRUTS.max));
    for (let i = 0; i < n; i++) {
      x = b.perchX + between(rand, -b.perchHalf, b.perchHalf);
      out.push({ kind: "run", to: x });
      out.push({
        kind: "pause",
        ms: between(rand, STRUT_PAUSE_MS.min, STRUT_PAUSE_MS.max),
        peck: rand() < 0.8,
      });
    }
    const side = rand() < 0.5 ? -1 : 1;
    const to = clamp(x + side * between(rand, 20, 60), b.minX, b.maxX);
    out.push({ kind: "hopDown", to });
    return out;
  }
  if (intro) {
    return [
      ...INTRO_IDLE,
      ...bursts(state.x, b.perchX, rand, INTRO_PAUSE_MS),
      { kind: "hopUp" },
    ];
  }
  // only head back up from a little way off, so it never hops straight back
  const nearPerch = Math.abs(state.x - b.perchX) < MIN_PERCH_TRIP;
  if (!nearPerch && rand() < PERCH_CHANCE) {
    return [...bursts(state.x, b.perchX, rand), { kind: "hopUp" }];
  }
  // somewhere else in range, far enough away to be worth the trip
  let to = between(rand, b.minX, b.maxX);
  if (Math.abs(to - state.x) < 80) {
    to = clamp(state.x + (to < state.x ? -1 : 1) * 120, b.minX, b.maxX);
  }
  return bursts(state.x, to, rand);
}
