// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./VogueFrameTour.css";
import "../../tokens.css";

const P = "maito-vogue-frame-tour";
const k = (name: string) => `${P}-${name}`;

export type VogueFrameTourProps = {
  /** How many targets the frame visits, from 2 to 5. */
  steps?: number;
  /** Pose angle of the brackets, in degrees. */
  tilt?: number;
  /** Change this number to start again from the first target. */
  restart?: number;
  /** Called with the new step index. */
  onStepChange?: (step: number) => void;
  /** Names of the targets, in order; the first five carry the built-in icons. */
  stops?: string[];
  ariaLabel?: string;
  className?: string;
};

type Box = { x: number; y: number; w: number; h: number };
type Pose = { x: number; y: number; r: number; s: number; o: number };

export const DEFAULT_STOPS = ["Search", "Filter", "Alerts", "Profile", "Create"];
const ICONS = [
  "M10.5 4.5a6 6 0 1 1 0 12 6 6 0 1 1 0-12zM15 15l5 5",
  "M4 5h16l-6 7v6l-4 2v-8z",
  "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0",
  "M12 12.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21c1-4.2 3.9-6.2 7.5-6.2s6.5 2 7.5 6.2",
  "M12 5v14M5 12h14",
];
const EASE = "cubic-bezier(.22,1,.36,1)";
const BOUNCE = "cubic-bezier(.34,1.56,.64,1)";
const ARM = 13;
const GAP = 7;
const PAD = 8;
const SIZE = PAD * 2 + ARM;
const ORIGIN = [PAD, SIZE - PAD];

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const tf = (p: Pose, i: number) => `translate(${p.x - ORIGIN[i]}px, ${p.y - ORIGIN[i]}px) rotate(${p.r}deg) scale(${p.s})`;
const bracketPath = (i: number) => {
  const o = ORIGIN[i], d = i ? -1 : 1;
  return `M${o} ${o + d * ARM}L${o} ${o}L${o + d * ARM} ${o}`;
};

export function VogueFrameTour({
  steps = 5,
  tilt = 8,
  restart = 0,
  onStepChange,
  stops: STOPS = DEFAULT_STOPS,
  ariaLabel = "Product tour",
  className,
}: VogueFrameTourProps) {
  const n = clamp(Math.round(steps), 2, STOPS.length);

  const [step, setStep] = useState(0);
  const [boxes, setBoxes] = useState<Box[] | null>(null);
  const [say, setSay] = useState("");

  const gradId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const targets = useRef<(HTMLButtonElement | null)[]>([]);
  const brackets = useRef<(HTMLDivElement | null)[]>([]);
  const last = useRef({ step: -1, run: restart, seen: false });

  const cur = Math.min(step, n - 1);
  const box = boxes?.[cur] ?? null;

  /* measure the targets relative to the stage */
  useIsoLayout(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () =>
      setBoxes(targets.current.slice(0, n).map(t => (t ? { ...offsetTo(t, el), w: t.offsetWidth, h: t.offsetHeight } : { x: 0, y: 0, w: 0, h: 0 })));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [n]);

  const go = (i: number) => {
    const to = clamp(i, 0, n - 1);
    if (to === cur) return;
    const onTarget = targets.current.indexOf(document.activeElement as HTMLButtonElement) >= 0;
    setStep(to);
    setSay(`${STOPS[to]}, ${to + 1} of ${n}`);
    onStepChange?.(to);
    if (onTarget) targets.current[to]?.focus();
  };

  /* the restart action from the parent */
  const firstRestart = useRef(true);
  useEffect(() => {
    if (firstRestart.current) { firstRestart.current = false; return; }
    setStep(0);
  }, [restart]);

  /* bracket poses for the current target */
  const sgn = cur % 2 ? -1 : 1;
  const poses: (Pose | null)[] = box
    ? [
        { x: box.x - GAP, y: box.y - GAP, r: -tilt * sgn, s: 1, o: 1 },
        { x: box.x + box.w + GAP, y: box.y + box.h + GAP, r: tilt * 0.45 * sgn, s: 1, o: 1 },
      ]
    : [null, null];

  /* the three-beat vogue: open and spin, travel on an arc, snap shut with a bounce */
  useIsoLayout(() => {
    const L = last.current;
    if (!poses[0]) return;
    const enter = !L.seen || L.run !== restart;
    const moved = enter || L.step !== cur;
    brackets.current.forEach((el, i) => {
      const to = poses[i];
      if (!el || !to || !moved || typeof el.animate !== "function" || reduced()) return;
      const dir = i ? 1 : -1;
      /* read where the bracket is right now, so a new step continues from there */
      const from = enter ? null : poseNow(el, i);
      el.getAnimations().forEach(a => a.cancel());
      if (!from) {
        el.animate(
          [{ transform: tf({ ...to, s: 0.2, r: to.r + 90 * dir }, i), opacity: 0 }, { transform: tf(to, i), opacity: 1 }],
          { duration: 480, delay: 80 + i * 50, easing: BOUNCE, fill: "backwards" },
        );
        return;
      }
      el.animate(dance(from, to, dir, i), { duration: 900, delay: i * 40, fill: "backwards" });
    });
    L.step = cur;
    L.run = restart;
    L.seen = true;
  });

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to: Record<string, number> = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: n - 1 };
    if (!(e.key in to)) return;
    e.preventDefault();
    go(to[e.key]);
  };

  const rootClass = [P + "-root", className ?? ""].filter(Boolean).join(" ");

  return (
    <div className={rootClass}>
      <div className={k("stage")} ref={stageRef}>
        <div className={k("bar")} role="toolbar" aria-label={ariaLabel} onKeyDown={onKey}>
          {STOPS.slice(0, n).map((name, i) => (
            <button key={name} type="button" ref={el => { targets.current[i] = el; }}
              className={`${k("target")} ${i === cur ? k("is-on") : ""}`}
              aria-label={name} aria-current={i === cur ? "step" : undefined} tabIndex={i === cur ? 0 : -1}
              onClick={() => go(i === cur ? (cur + 1) % n : i)}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className={k("icon")}><path d={ICONS[i]} /></svg>
            </button>
          ))}
        </div>

        {[0, 1].map(i => (
          <div key={i} ref={el => { brackets.current[i] = el; }} className={k("bracket")} aria-hidden="true"
            style={{ width: SIZE, height: SIZE, transformOrigin: `${ORIGIN[i]}px ${ORIGIN[i]}px`, transform: poses[i] ? tf(poses[i]!, i) : undefined, opacity: poses[i] ? 1 : 0 }}>
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE}>
              <defs>
                <linearGradient id={`${gradId}-${i}`} x1={i ? 1 : 0} y1={i ? 1 : 0} x2={i ? 0 : 1} y2={i ? 0 : 1}>
                  <stop offset="0" className={k("g-indigo")} />
                  <stop offset=".55" className={k("g-orchid")} />
                  <stop offset="1" className={k("g-haze")} />
                </linearGradient>
              </defs>
              <path d={bracketPath(i)} className={k("b-edge")} />
              <path d={bracketPath(i)} className={k("b-fill")} stroke={`url(#${gradId}-${i})`} />
            </svg>
          </div>
        ))}
      </div>
      <p className={k("sr")} aria-live="polite">{say}</p>
    </div>
  );
}

/* layout offsets, so a target caught mid-press still measures at rest */
function offsetTo(el: HTMLElement, root: HTMLElement) {
  let x = 0, y = 0, node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/* the pose a bracket shows at this instant, read from its computed matrix */
function poseNow(el: HTMLElement, i: number): Pose | null {
  const cs = getComputedStyle(el);
  const o = parseFloat(cs.opacity);
  if (!(o > 0.05) || typeof DOMMatrixReadOnly === "undefined") return null;
  const m = new DOMMatrixReadOnly(cs.transform);
  return { x: m.e + ORIGIN[i], y: m.f + ORIGIN[i], r: (Math.atan2(m.b, m.a) * 180) / Math.PI, s: Math.hypot(m.a, m.b) || 1, o };
}

function dance(p0: Pose, p1: Pose, dir: number, i: number): Keyframe[] {
  const open = 12 * dir, spin = 14 * dir;
  const a = { ...p0, x: p0.x + open, y: p0.y + open, r: p0.r + spin, s: 1 };
  const b = { ...p1, x: p1.x + open, y: p1.y + open, r: p1.r + spin };
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  /* both brackets bow away from the row, each to its own side */
  const nx = (-dy / d) * dir * Math.sign(dx || 1), ny = (dx / d) * dir * Math.sign(dx || 1);
  const lift = Math.min(22, 6 + d * 0.1);
  const frames: Keyframe[] = [
    { transform: tf(p0, i), opacity: 1, offset: 0, easing: EASE },
    { transform: tf(a, i), opacity: 1, offset: 0.17, easing: "linear" },
  ];
  for (let j = 1; j < 6; j++) {
    const t = j / 6, s = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), bump = Math.sin(Math.PI * t) * lift;
    frames.push({
      transform: tf({ ...a, x: a.x + dx * s + nx * bump, y: a.y + dy * s + ny * bump, r: a.r + (b.r - a.r) * s + dir * 10 * Math.sin(Math.PI * t) }, i),
      opacity: 1, offset: 0.17 + 0.4 * t, easing: "linear",
    });
  }
  frames.push({ transform: tf(b, i), opacity: 1, offset: 0.57, easing: BOUNCE }, { transform: tf(p1, i), opacity: 1, offset: 1 });
  return frames;
}
