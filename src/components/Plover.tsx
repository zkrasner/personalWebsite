"use client";

import { useEffect, useRef } from "react";
import {
  introStart,
  plan,
  type PloverAction,
  type PloverBounds,
} from "@/lib/plover";
import { track } from "@/lib/analytics";

// The piping plover from Tiny Ipswich (tinyipswich.live), in its own colors.
const SIZE = 36;
const HALF = SIZE / 2;
/** The click target around it: 44px, the minimum touch target. */
const HIT = 44;
/** Empty space under its feet in the drawing (px at SIZE). */
const FOOT = (5 / 48) * SIZE;
/** How far either side of the perch it wanders on the line (px). */
const WANDER = 240;
const RUN_PX_PER_S = 110;
const STRUT_PX_PER_S = 50;
const HOP_UP_MS = 650;
/** Extra flight time per px when it flies up from further away (clicked). */
const FLY_MS_PER_PX = 1.6;
const HOP_DOWN_MS = 450;
const START_DELAY_MS = 300;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const arc = (t: number) => 4 * t * (1 - t);

/**
 * Lives on the divider under the hero: runs to the `[data-plover-perch]` label, hops onto it,
 * struts about pecking at it, wanders the line nearby and comes back now and then. Clicked, it
 * flies straight up to the label. Must sit inside the hero's `<section>`, whose bottom edge is
 * the divider's top. Still on the perch under prefers-reduced-motion.
 */
export default function Plover() {
  const wrap = useRef<HTMLButtonElement>(null);
  const body = useRef<SVGSVGElement>(null);
  const wing = useRef<SVGGElement>(null);
  const flyUp = useRef<() => void>(() => {});

  useEffect(() => {
    const el = wrap.current!;
    const svg = body.current!;
    const section = el.closest("section")!;
    const perchEl = section.querySelector<HTMLElement>("[data-plover-perch]");
    if (!perchEl) return;

    // Layout offsets, not getBoundingClientRect: they ignore transforms, so the hero's
    // fade-in slide can't put the perch in the wrong place.
    const offsetIn = (e: HTMLElement) => {
      let left = 0;
      let top = 0;
      for (
        let n: HTMLElement | null = e;
        n && n !== section;
        n = n.offsetParent as HTMLElement | null
      ) {
        left += n.offsetLeft;
        top += n.offsetTop;
      }
      return { left, top };
    };
    let b: PloverBounds = {
      minX: 0,
      maxX: 0,
      perchX: 0,
      perchY: 0,
      perchHalf: 0,
    };
    const measure = () => {
      const p = offsetIn(perchEl);
      const pad = parseFloat(getComputedStyle(section).paddingLeft);
      // the caps sit a little below the top of the text's line box
      const lead =
        (perchEl.offsetHeight -
          parseFloat(getComputedStyle(perchEl).fontSize) * 0.7) /
        2;
      const perchX = p.left + perchEl.offsetWidth / 2;
      b = {
        minX: Math.max(pad + HALF, perchX - WANDER),
        maxX: Math.min(section.offsetWidth - pad - HALF, perchX + WANDER),
        perchX,
        // + a few px so its toes rest on the caps rather than in them
        perchY: section.offsetHeight - p.top - lead + 3,
        perchHalf: Math.max(0, perchEl.offsetWidth / 2 - HALF * 0.6),
      };
    };

    let x = 0;
    let y = 0;
    let facing = 1;
    let tilt = 0;
    let perched = false;
    const draw = (flutter = false) => {
      el.style.transform = `translate(${x - HIT / 2}px, ${FOOT - y}px)`;
      svg.style.transform = `scaleX(${facing}) rotate(${tilt}deg)`;
      wing.current!.style.opacity = flutter ? "1" : "0";
      // on the label it lets clicks through to the link underneath
      el.style.pointerEvents = perched ? "none" : "auto";
    };

    measure();
    // was the bird on the label when they clicked it? (is the pecking a nudge?)
    const link = perchEl.closest("a");
    const onLinkClick = () =>
      track("location_click", { plover: perched ? "perched" : "away" });
    link?.addEventListener("click", onLinkClick);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      perched = true;
      const sit = () => {
        measure();
        x = b.perchX;
        y = b.perchY;
        draw();
      };
      sit();
      el.style.opacity = "1";
      const ro = new ResizeObserver(sit);
      ro.observe(section);
      return () => {
        ro.disconnect();
        link?.removeEventListener("click", onLinkClick);
      };
    }

    x = introStart(b);
    /** Until it first lands on the perch, every plan heads there, quickly. */
    let intro = true;
    let queue: PloverAction[] = plan({ x, perched }, b, Math.random, intro);
    let action: PloverAction | null = null;
    let from = { x, y };
    let t0 = 0;
    let dur = 0;
    let clock = -START_DELAY_MS;
    let last = 0;
    let raf = 0;
    draw();
    // there from the start, waiting just left of the location
    el.style.opacity = "1";

    const start = (a: PloverAction) => {
      // layout can move without a resize (fonts, the fade-in): measure every move
      measure();
      action = a;
      from = { x, y };
      t0 = clock;
      const to =
        a.kind === "run" || a.kind === "hopDown"
          ? a.to
          : a.kind === "hopUp"
            ? b.perchX
            : x;
      if (Math.abs(to - x) > 0.5) facing = Math.sign(to - x);
      switch (a.kind) {
        case "run":
          dur =
            (Math.abs(a.to - x) / (perched ? STRUT_PX_PER_S : RUN_PX_PER_S)) *
            1000;
          break;
        case "hopUp":
          dur = HOP_UP_MS + Math.abs(b.perchX - x) * FLY_MS_PER_PX;
          break;
        case "hopDown":
          perched = false;
          dur = HOP_DOWN_MS;
          break;
        default:
          dur = a.ms;
      }
    };

    const step = (a: PloverAction, t: number) => {
      const ground = perched ? b.perchY : 0;
      tilt = 0;
      let flutter = false;
      switch (a.kind) {
        case "run":
          x = lerp(from.x, a.to, t);
          y =
            ground + Math.abs(Math.sin(((t * dur) / 1000) * Math.PI * 7)) * 1.5;
          break;
        case "pause":
          y = ground;
          // a double peck in the middle of the pause
          if (a.peck && t > 0.2 && t < 0.8)
            tilt = 25 * Math.abs(Math.sin(((t - 0.2) / 0.6) * Math.PI * 2));
          break;
        case "perch":
          y = ground;
          break;
        case "hopUp": {
          flutter = true;
          const lift = 16 + Math.abs(b.perchX - from.x) * 0.08;
          x = lerp(from.x, b.perchX, t);
          y = lerp(from.y, b.perchY, t) + lift * arc(t);
          break;
        }
        case "hopDown":
          flutter = true;
          x = lerp(from.x, a.to, t);
          y = lerp(from.y, 0, t) + 10 * arc(t);
          break;
      }
      draw(flutter);
    };

    const frame = (now: number) => {
      clock += Math.min(now - (last || now), 50);
      last = now;
      if (clock >= 0) {
        el.style.opacity = "1";
        if (!action) {
          if (!queue.length)
            queue = plan({ x, perched }, b, Math.random, intro);
          start(queue.shift()!);
        }
        const a = action!;
        const t = dur > 0 ? Math.min(1, (clock - t0) / dur) : 1;
        step(a, t);
        if (t >= 1) {
          if (a.kind === "hopUp") {
            perched = true;
            intro = false;
            queue = [];
            draw();
          }
          // a long still pause on the line: look the other way
          if (a.kind === "pause" && !a.peck && !perched && a.ms >= 900)
            facing = -facing;
          action = null;
        }
      }
      raf = requestAnimationFrame(frame);
    };

    flyUp.current = () => {
      if (perched || action?.kind === "hopUp") return;
      track("plover_click");
      intro = false;
      queue = [{ kind: "hopUp" }];
      action = null;
      if (clock < 0) clock = 0;
    };

    let onScreen = true;
    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run();
    });
    io.observe(section);
    let sized = false;
    const ro = new ResizeObserver(() => {
      // it fires once on observe: nothing has moved yet
      if (!sized) {
        sized = true;
        return;
      }
      measure();
      x = perched ? b.perchX : Math.min(b.maxX, Math.max(b.minX, x));
      y = perched ? b.perchY : 0;
      // a resize mid-move would jump; start the next move from here instead
      action = null;
      queue = [];
      draw();
    });
    ro.observe(section);
    document.addEventListener("visibilitychange", run);
    run();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", run);
      link?.removeEventListener("click", onLinkClick);
    };
  }, []);

  return (
    // A mouse or tap toy only: the location link next to it is the real control.
    <button
      ref={wrap}
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      data-plover
      onClick={() => flyUp.current()}
      className="absolute left-0 bottom-0 z-10 flex items-end justify-center p-0 border-0 bg-transparent cursor-pointer opacity-0 pointer-events-none transition-opacity duration-300"
      style={{ width: HIT, height: HIT }}
    >
      <svg
        ref={body}
        viewBox="0 0 48 48"
        width={SIZE}
        height={SIZE}
        style={{ transformOrigin: "50% 90%" }}
      >
        <path
          d="M17 36 l-2 7 M25 37 l1 6"
          stroke="#e48b3a"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <ellipse cx="22" cy="27" rx="15" ry="11" fill="#e8d6b0" />
        <path
          d="M8 27 q14 15 29 1 q-6 10 -16 10 q-10 0 -13 -11z"
          fill="#fbf8f1"
        />
        <path d="M7 24 l-6 -4 l7 1z" fill="#d9c49a" />
        <circle cx="34" cy="17" r="8" fill="#e8d6b0" />
        <path d="M27 21 q7 4 13 0 l0 2.4 q-7 4 -13 0z" fill="#2a2522" />
        <path d="M41 16.5 l6 1.6 l-6 1.4z" fill="#e48b3a" />
        <path d="M45 18 l2 0.1 l-2 0.9z" fill="#2a2522" />
        <circle cx="36.5" cy="15.5" r="1.4" fill="#2a2522" />
        <path
          d="M30 11.5 q4 -2 8 0"
          stroke="#2a2522"
          strokeWidth={1.6}
          fill="none"
          strokeLinecap="round"
        />
        {/* raised wing, shown while it flutters */}
        <g ref={wing} style={{ opacity: 0 }}>
          <path d="M12 24 q2 -16 16 -18 q-2 12 -16 18z" fill="#d9c49a" />
          <path
            d="M14 22 q4 -10 12 -13"
            stroke="#b9a47a"
            strokeWidth={1.2}
            fill="none"
          />
        </g>
      </svg>
    </button>
  );
}
