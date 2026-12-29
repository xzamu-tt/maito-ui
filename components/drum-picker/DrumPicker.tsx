// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./DrumPicker.css";
import "../../tokens.css";

export type DrumPickerScale = "hour" | "day";

export type DrumPickerProps = {
  /** Half-hour slots or days. */
  scale?: DrumPickerScale;
  /** Called with the chosen option. */
  onChange?: (option: string) => void;
  className?: string;
  /** Option labels to pick from; replaces the scale's generated list. */
  options?: string[];
};

type Option = { short: string; long: string };
const STEP = (34 * Math.PI) / 180;
export const DEFAULT_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const OPTIONS: Record<DrumPickerScale, Option[]> = {
  hour: Array.from({ length: 29 }, (_, i) => {
    const m = 7 * 60 + i * 30;
    const t = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
    return { short: t, long: t };
  }),
  day: Array.from({ length: 17 }, (_, i) => ({
    short: `${DEFAULT_DAYS[i % 7].slice(0, 3)} ${i + 1}`,
    long: `${DEFAULT_DAYS[i % 7]} ${i + 1}`,
  })),
};
const INITIAL: Record<DrumPickerScale, number> = { hour: 4, day: 3 };

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function DrumPicker({
  scale = "hour",
  onChange,
  className,
  options,
}: DrumPickerProps) {
  const optionsKey = options?.length ? options.join("\u0000") : "";
  const list = useMemo<Option[]>(
    () => (options?.length ? options.map((o) => ({ short: o, long: o })) : OPTIONS[scale] ?? OPTIONS.hour),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scale, optionsKey],
  );
  const n = list.length;
  const first = () => Math.min(INITIAL[scale] ?? 0, n - 1);
  const [value, setValue] = useState(first);

  const drum = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLSpanElement | null)[]>([]);
  const pos = useRef(value);
  const vel = useRef(0);
  const raf = useRef(0);
  const target = useRef(value);
  const drag = useRef<{ x: number; pos: number; t: number; v: number } | null>(null);
  const lastWheel = useRef(0);

  target.current = value;

  const paint = () => {
    const el = drum.current;
    if (!el) return;
    const R = el.clientWidth * 0.44;
    items.current.forEach((e, i) => {
      if (!e) return;
      const d = i - pos.current, th = d * STEP;
      if (Math.abs(th) >= Math.PI / 2) { e.style.opacity = "0"; return; }
      const c = Math.cos(th), focus = Math.max(0, 1 - Math.abs(d));
      const sy = 0.52 + 0.48 * focus, sx = sy * c;
      e.style.transform = `translate(calc(-50% + ${R * Math.sin(th)}px), -50%) scale(${sx}, ${sy})`;
      e.style.opacity = String(Math.pow(c, 1.6) * (0.4 + 0.6 * focus));
    });
  };

  /* the marker folds to a dot while the drum turns and springs open when it lands */
  const spin = (on: boolean) => {
    const el = drum.current;
    if (!el) return;
    if (on) el.setAttribute("data-spin", ""); else el.removeAttribute("data-spin");
  };

  const loop = () => {
    if (!drag.current) {
      vel.current = (vel.current + (target.current - pos.current) * 0.16) * 0.68;
      pos.current += vel.current;
      if (Math.abs(target.current - pos.current) < 0.001 && Math.abs(vel.current) < 0.001) {
        pos.current = target.current;
        paint();
        raf.current = 0;
        spin(false);
        return;
      }
    }
    paint();
    raf.current = requestAnimationFrame(loop);
  };
  const settle = () => {
    if (reducedMotion() && !drag.current) { pos.current = target.current; vel.current = 0; paint(); spin(false); return; }
    if (!raf.current) { spin(true); raf.current = requestAnimationFrame(loop); }
  };

  const go = (v: number) => {
    const next = Math.max(0, Math.min(n - 1, v));
    if (next !== value) { setValue(next); onChange?.(list[next].long); }
    else settle();
  };

  const wheelStep = useRef<(d: number) => void>(() => undefined);
  wheelStep.current = (d: number) => go(value + d);

  /* new scale: reset and spin in once */
  useLayoutEffect(() => {
    const v = first();
    setValue(v);
    target.current = v;
    pos.current = v + (reducedMotion() ? 0 : 2.5);
    vel.current = 0;
    paint();
    settle();
  }, [scale, optionsKey]);

  useEffect(() => { settle(); }, [value]);

  useEffect(() => {
    const el = drum.current;
    if (!el) return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(el);
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      e.preventDefault();
      const now = performance.now();
      if (Math.abs(d) < 4 || now - lastWheel.current < 140) return;
      lastWheel.current = now;
      wheelStep.current(Math.sign(d));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => { ro.disconnect(); el.removeEventListener("wheel", onWheel); cancelAnimationFrame(raf.current); raf.current = 0; };
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, number> = {
      ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1,
      Home: 0, End: n - 1, PageUp: value + 4, PageDown: value - 4,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key]);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, pos: pos.current, t: performance.now(), v: 0 };
    vel.current = 0;
    spin(true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = drum.current;
    if (!d || !el) return;
    const p = d.pos - (e.clientX - d.x) / (el.clientWidth * 0.44 * STEP);
    const now = performance.now();
    d.v = ((p - pos.current) / Math.max(1, now - d.t)) * 16;
    d.t = now;
    /* past either end the drum gives way at a third of the pointer's travel */
    pos.current = p < 0 ? p * 0.3 : p > n - 1 ? n - 1 + (p - (n - 1)) * 0.3 : p;
    paint();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = drum.current;
    if (!d || !el) return;
    /* a tap picks the value under the finger */
    if (e.type === "pointerup" && Math.abs(e.clientX - d.x) < 6) {
      const r = el.getBoundingClientRect();
      const s = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * 0.44)));
      drag.current = null;
      vel.current = 0;
      go(Math.round(d.pos + Math.asin(s) / STEP));
      return;
    }
    vel.current = d.v;
    drag.current = null;
    go(Math.round(pos.current + d.v * 6));
  };

  return (
    <div className={["maito-drum-picker", className].filter(Boolean).join(" ")}>
      <div
        ref={drum}
        className="maito-drum-picker-roll"
        tabIndex={0}
        role="slider"
        aria-label={scale === "day" ? "Day" : "Time"}
        aria-valuemin={0}
        aria-valuemax={n - 1}
        aria-valuenow={value}
        aria-valuetext={list[value]?.long}
        onKeyDown={onKey}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {list.map((o, i) => (
          <span key={`${scale}-${i}`} ref={(el) => { items.current[i] = el; }} className="maito-drum-picker-item" aria-hidden="true">
            {o.short}
          </span>
        ))}
        <span className="maito-drum-picker-mark" aria-hidden="true" />
      </div>
      <div className="maito-drum-picker-sr" aria-live="polite">{list[value]?.long}</div>
    </div>
  );
}
