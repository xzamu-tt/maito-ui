// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./TubeRewind.css";
import "../../tokens.css";

const s = {
  root: "maito-tube-rewind",
  track: "maito-tube-rewind-track",
  tubes: "maito-tube-rewind-tubes",
  tube: "maito-tube-rewind-tube",
  fill: "maito-tube-rewind-fill",
  aurora: "maito-tube-rewind-aurora",
  head: "maito-tube-rewind-playhead",
  stem: "maito-tube-rewind-stem",
  knob: "maito-tube-rewind-knob",
  roll: "maito-tube-rewind-roll",
  digit: "maito-tube-rewind-digit",
  sr: "maito-tube-rewind-sr",
};

export type RewindStep = {
  /** One or two words, read by screen readers. */
  label: string;
};

export type TubeRewindProps = {
  /** Checkpoints, oldest first. A new array resets the playhead to the end. */
  steps?: RewindStep[];
  /** Called with the step kept (1-based) when the playhead is released on a new step. */
  onRestore?: (step: number) => void;
  className?: string;
  style?: CSSProperties;
};

const GAP = 6;
const STIFFNESS = 320;
const DAMPING = 26;
const STAGGER = 30;

export const DEMO_STEPS: RewindStep[] = [
  { label: "Read issue" },
  { label: "Searched" },
  { label: "Planned" },
  { label: "Edited" },
  { label: "Ran tests" },
  { label: "Fixed" },
  { label: "Ran tests" },
  { label: "Edited docs" },
  { label: "Linted" },
  { label: "Committed" },
  { label: "Opened PR" },
];

const rubber = (over: number) => (over * 0.35) / (1 + Math.abs(over) / 90);

export function TubeRewind({ steps = DEMO_STEPS, onRestore, className, style }: TubeRewindProps) {
  const n = steps.length;
  const [pos, setPos] = useState({ at: n, from: n });
  const [dragging, setDragging] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const tubesRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);

  // Imperative motion state: the playhead x is written straight to the DOM.
  const m = useRef({ x: 0, v: 0, target: 0, width: 0, raf: 0, last: 0, drag: false, px: 0, pt: 0, offset: 0, decay: false, startAt: n, p0: 0 });
  const atRef = useRef(n);

  const tubeWidth = () => (n > 0 ? (m.current.width - (n - 1) * GAP) / n : 0);
  const xOf = (at: number) => at * (tubeWidth() + GAP) - GAP / 2;
  const atOf = (x: number) => Math.min(n, Math.max(1, Math.round((x + GAP / 2) / (tubeWidth() + GAP))));

  const paint = () => {
    if (headRef.current) headRef.current.style.transform = `translate3d(${m.current.x.toFixed(2)}px,0,0)`;
  };

  const setAt = (at: number) => {
    if (at === atRef.current) return;
    const from = atRef.current;
    atRef.current = at;
    setPos({ at, from });
  };

  const stop = () => {
    cancelAnimationFrame(m.current.raf);
    m.current.raf = 0;
  };

  const tick = (now: number) => {
    const st = m.current;
    const dt = Math.min(0.032, (now - st.last) / 1000 || 0.016);
    st.last = now;
    if (st.drag) {
      // Pressing the track away from the playhead: close the gap, then follow 1:1.
      st.offset *= Math.pow(0.0004, dt);
      if (Math.abs(st.offset) < 0.5) st.offset = 0;
      st.x = bounded(st.px + st.offset);
      setAt(atOf(st.x));
      paint();
      st.raf = st.offset === 0 ? 0 : requestAnimationFrame(tick);
      return;
    }
    const a = -STIFFNESS * (st.x - st.target) - DAMPING * st.v;
    st.v += a * dt;
    st.x += st.v * dt;
    if (Math.abs(st.v) < 4 && Math.abs(st.x - st.target) < 0.2) {
      st.x = st.target;
      st.v = 0;
      paint();
      st.raf = 0;
      return;
    }
    paint();
    st.raf = requestAnimationFrame(tick);
  };

  const run = () => {
    if (m.current.raf) return;
    m.current.last = performance.now();
    m.current.raf = requestAnimationFrame(tick);
  };

  const bounded = (x: number) => {
    const lo = xOf(1);
    const hi = xOf(n);
    return x < lo ? lo + rubber(x - lo) : x > hi ? hi + rubber(x - hi) : x;
  };

  const springTo = (at: number) => {
    const st = m.current;
    st.target = xOf(at);
    setAt(at);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stop();
      st.x = st.target;
      st.v = 0;
      paint();
    } else run();
  };

  // Measure, and keep the playhead on its step when the width or the steps change.
  useLayoutEffect(() => {
    const el = tubesRef.current;
    if (!el) return;
    const place = (w: number) => {
      const st = m.current;
      if (Math.abs(st.width - w) < 0.5) return;
      st.width = w;
      if (st.drag) return;
      stop();
      st.x = st.target = xOf(atRef.current);
      st.v = 0;
      paint();
    };
    place(el.getBoundingClientRect().width);
    setReady(true);
    const ro = new ResizeObserver(([e]) => place(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [n]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    springTo(steps.length);
  }, [steps]);

  useEffect(() => stop, []);

  const localX = (clientX: number) => clientX - (tubesRef.current?.getBoundingClientRect().left ?? 0);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || n === 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    headRef.current?.focus({ preventScroll: true });
    const st = m.current;
    const onHead = !!headRef.current && headRef.current.contains(e.target as Node);
    stop();
    st.drag = true;
    st.px = localX(e.clientX);
    st.pt = e.timeStamp;
    st.offset = st.x - st.px;
    st.decay = !onHead;
    st.v = 0;
    st.startAt = atRef.current;
    st.p0 = st.px;
    setDragging(true);
    if (st.decay) run();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = m.current;
    if (!st.drag) return;
    const px = localX(e.clientX);
    const dt = Math.max(1, e.timeStamp - st.pt) / 1000;
    st.v = st.v * 0.6 + ((px - st.px) / dt) * 0.4;
    st.px = px;
    st.pt = e.timeStamp;
    if (st.raf) return;
    st.x = bounded(px + st.offset);
    setAt(atOf(st.x));
    paint();
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = m.current;
    if (!st.drag) return;
    st.drag = false;
    stop();
    setDragging(false);
    // Keep the throw: a quiet pointer lands on the nearest step, a flick carries further.
    if (e.timeStamp - st.pt > 80) st.v = 0;
    // A tap away from the playhead rewinds straight to the tapped step.
    const tapped = st.decay && e.type === "pointerup" && Math.abs(localX(e.clientX) - st.p0) < 8;
    const at = atOf(tapped ? st.p0 : st.x + st.v * 0.14);
    springTo(at);
    if (at !== st.startAt) {
      setMessage(`Rewound to step ${at} of ${n}, ${steps[at - 1]?.label ?? ""}`);
      onRestore?.(at);
    }
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    const go: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -3, PageUp: 3 };
    let at = atRef.current;
    if (e.key in go) at += go[e.key];
    else if (e.key === "Home") at = 1;
    else if (e.key === "End" || e.key === "Escape") at = n;
    else return;
    e.preventDefault();
    at = Math.min(n, Math.max(1, at));
    if (at === atRef.current) return;
    springTo(at);
    onRestore?.(at);
  };

  const { at, from } = pos;
  const current = steps[at - 1];
  const lo = Math.min(at, from);
  const hi = Math.max(at, from);

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      data-drag={dragging || undefined}
      data-ready={ready || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className={s.track}>
        <div ref={tubesRef} className={s.tubes}>
          {steps.map((_, i) => {
            const changed = !dragging && i >= lo && i < hi;
            const wave = changed ? Math.min(8, at < from ? from - 1 - i : i - from) * STAGGER : 0;
            return (
              <div
                key={i}
                className={s.tube}
                data-lit={i < at || undefined}
                data-now={i === at - 1 || undefined}
                style={{ "--tr-wave": `${wave}ms` } as CSSProperties}
              >
                <i className={s.fill} />
                <i className={s.aurora} />
              </div>
            );
          })}
        </div>
      </div>

      {n > 0 && (
        <div
          ref={headRef}
          className={s.head}
          role="slider"
          tabIndex={0}
          aria-label="Checkpoint"
          aria-valuemin={1}
          aria-valuemax={n}
          aria-valuenow={at}
          aria-valuetext={current ? `Step ${at} of ${n}, ${current.label}` : undefined}
          onKeyDown={onKeyDown}
        >
          <i className={s.stem} />
          <span className={s.knob} aria-hidden="true">
            <span className={s.roll} style={{ transform: `translateY(${-(at - 1) * 100}%)` }}>
              {steps.map((_, i) => (
                <span key={i} className={s.digit}>{i + 1}</span>
              ))}
            </span>
          </span>
        </div>
      )}

      <span className={s.sr} aria-live="polite">{message}</span>
    </div>
  );
}

export default TubeRewind;
