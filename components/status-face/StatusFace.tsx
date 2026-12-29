// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./StatusFace.css";
import "../../tokens.css";

const P = "maito-status-face-";
/* prefixed class names: c("layer", on && "on") -> "maito-status-face-layer maito-status-face-on" */
const c = (...n: (string | false | undefined)[]) => n.filter(Boolean).map((x) => P + x).join(" ");

export type StatusFaceProps = {
  /** Health, 0 to 100. The face changes gesture as it crosses each state. */
  health?: number;
  /** Names for the five states, healthiest first. */
  names?: string[];
  className?: string;
};

const st = `class="${P}s"`;

/* Five gestures, each with eyes and a mouth drawn in a 48 unit box. */
const FACES = [
  { name: "Operational", svg:
    `<ellipse cx="16.5" cy="19" rx="2.4" ry="3.4"/><ellipse cx="31.5" cy="19" rx="2.4" ry="3.4"/>` +
    `<path ${st} d="M15.5 28.5Q24 38 32.5 28.5"/>` },
  { name: "Slow", svg:
    `<circle cx="16.5" cy="19" r="3"/><circle cx="31.5" cy="19" r="3"/>` +
    `<path ${st} d="M19 31.5H29"/>` },
  { name: "Degraded", svg:
    `<path d="M13.5 19.5H19.5A3 3 0 0 1 13.5 19.5Z"/><path ${st} d="M12.5 19.5H20.5"/>` +
    `<path d="M28.5 19.5H34.5A3 3 0 0 1 28.5 19.5Z"/><path ${st} d="M27.5 19.5H35.5"/>` +
    `<path ${st} d="M15 31q3-3 6 0t6 0t6 0"/>` },
  { name: "Erroring", svg:
    `<circle ${st} cx="16" cy="19" r="4.2"/><circle cx="16" cy="19" r="1.5"/>` +
    `<circle ${st} cx="32" cy="19" r="4.2"/><circle cx="32" cy="19" r="1.5"/>` +
    `<ellipse ${st} cx="24" cy="33" rx="3.2" ry="4"/>` },
  { name: "Down", svg:
    `<path ${st} d="M13.5 16.5L19.5 22.5M19.5 16.5L13.5 22.5M28.5 16.5L34.5 22.5M34.5 16.5L28.5 22.5"/>` +
    `<path ${st} d="M16.5 31Q23 29.5 31.5 33.5"/>` },
];
export const DEFAULT_NAMES = FACES.map((f) => f.name);
const expr = (h: number) => (h >= 85 ? 0 : h >= 65 ? 1 : h >= 45 ? 2 : h >= 20 ? 3 : 4);
/* half the thumb: the rail starts and ends this far inside the touch area */
const INSET = 14;
const clampH = (h: number) => Math.min(100, Math.max(0, Math.round(h)));

export function StatusFace({ health = 72, names = DEFAULT_NAMES, className }: StatusFaceProps) {
  const [h, setH] = useState(() => clampH(health));
  const [said, setSaid] = useState("");
  const gid = P + "aurora-" + useId().replace(/[^a-zA-Z0-9]/g, "");

  const pullRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; on: boolean } | null>(null);

  useEffect(() => { setH(clampH(health)); }, [health]);

  /* gesture change: the tile dips, springs past its size and settles; going down adds a shake */
  const e = expr(h);
  const prevE = useRef(e);
  useEffect(() => {
    if (prevE.current === e) return;
    prevE.current = e;
    setSaid(`${names[e] ?? FACES[e].name}, ${h} percent`);
    const body = bodyRef.current;
    if (!body?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    body.animate(
      [{ transform: "scale(1)" }, { transform: "scale(.93)", offset: 0.22 }, { transform: "scale(1.04)", offset: 0.62 }, { transform: "scale(1)" }],
      { duration: 480, easing: "ease-in-out", composite: "add" },
    );
    if (e === 4) {
      body.animate(
        [0, -3, 3, -2, 1, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 320, delay: 200, easing: "ease-in-out", composite: "add" },
      );
    }
    // h is read only when the gesture changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e]);

  /* the track under the face: tap a point or slide sideways; past either end the face stretches.
     A tap lands on release, so a page scroll that starts here changes nothing. */
  const valueAt = (ev: PointerEvent<HTMLButtonElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const raw = ((ev.clientX - r.left - INSET) / Math.max(1, r.width - INSET * 2)) * 100;
    return { next: clampH(raw), over: raw - clampH(raw) };
  };
  const stretch = (over: number) => {
    const pull = pullRef.current;
    if (!pull) return;
    pull.style.transition = over ? "none" : "";
    pull.style.transform = over ? `translateX(${(over * 0.35) / (1 + Math.abs(over) / 60)}px)` : "";
  };
  const onDown = (ev: PointerEvent<HTMLButtonElement>) => {
    if (ev.button !== 0) return;
    drag.current = { x: ev.clientX, on: false };
  };
  const onMove = (ev: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.on) {
      if (Math.abs(ev.clientX - d.x) < 6) return;
      d.on = true;
      ev.currentTarget.setPointerCapture(ev.pointerId);
    }
    const { next, over } = valueAt(ev);
    stretch(over);
    setH(next);
  };
  const onUp = (ev: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    if (!drag.current.on) setH(valueAt(ev).next);
    onCancel();
  };
  const onCancel = () => {
    drag.current = null;
    stretch(0);
  };

  const onKey = (ev: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = {
      ArrowUp: h + 5, ArrowRight: h + 5, ArrowDown: h - 5, ArrowLeft: h - 5,
      PageUp: h + 20, PageDown: h - 20, Home: 0, End: 100,
    };
    if (!(ev.key in keys)) return;
    ev.preventDefault();
    setH(clampH(keys[ev.key]));
  };

  const digits = [Math.floor(h / 100), Math.floor(h / 10) % 10, h % 10];

  return (
    <div className={[c("root"), className].filter(Boolean).join(" ")}>
      <span className={c("tile")} aria-hidden="true">
        <span className={c("pull")} ref={pullRef}>
          <span className={c("body")} ref={bodyRef}>
            <svg className={c("svg")} viewBox="0 0 48 48" aria-hidden="true">
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                  <stop className={c("g0")} offset="0" />
                  <stop className={c("g1")} offset=".34" />
                  <stop className={c("g2")} offset=".72" />
                  <stop className={c("g3")} offset="1" />
                </linearGradient>
              </defs>
              {FACES.map((f, k) => (
                <g key={f.name} className={c("layer", "l" + k, k === e && "on")}>
                  <rect className={c("bg")} x=".25" y=".25" width="47.5" height="47.5" rx="6.6" fill={k === 0 ? `url(#${gid})` : undefined} />
                  <g className={c("face-g")} dangerouslySetInnerHTML={{ __html: f.svg }} />
                </g>
              ))}
            </svg>
          </span>
        </span>
      </span>

      <span className={c("num")} aria-hidden="true">
        {digits.map((d, k) => (
          <span key={k} className={c("col")} hidden={(k === 0 && h < 100) || (k === 1 && h < 10)}>
            <span className={c("strip")} style={{ "--sf-d": d } as CSSProperties}>
              {[..."0123456789"].map((n) => <span key={n} className={c("digit")}>{n}</span>)}
            </span>
          </span>
        ))}
        <span className={c("unit")}>%</span>
      </span>

      <button
        className={c("track")}
        type="button"
        role="slider"
        aria-label="Service health"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={h}
        aria-valuetext={`${names[e] ?? FACES[e].name}, ${h} percent`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onKeyDown={onKey}
      >
        <span className={c("rail")} aria-hidden="true">
          <span className={c("fill")} style={{ transform: `scaleX(${h / 100})` }} />
          {[20, 45, 65, 85].map((t) => <span key={t} className={c("tick")} style={{ left: `${t}%` }} />)}
          <span className={c("lane")}>
            <span className={c("slide")} style={{ transform: `translateX(${h}%)` }}>
              <span className={c("thumb")} />
            </span>
          </span>
        </span>
      </button>

      <span className={c("sr")} aria-live="polite">{said}</span>
    </div>
  );
}
