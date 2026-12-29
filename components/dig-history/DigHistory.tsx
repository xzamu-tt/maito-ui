// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./DigHistory.css";
import "../../tokens.css";

const p = "maito-dig-history";

export type DigVersion = { id: number; day: number; min: number; who: string };

export type DigHistoryProps = {
  /** Number of saved versions under the current one. */
  layers?: number;
  /** Counter: each change steps one version deeper. */
  dig?: number;
  /** Called with the restored version's position (1 = just under the current one). */
  onRestore?: (depth: number) => void;
  /** Saved versions, newest first; each id is its index in the list. */
  versions?: DigVersion[];
  className?: string;
};

const TODAY = 8;
const ROW = 44;
const PITCH = 50;

export const DEFAULT_VERSIONS: DigVersion[] = [
  { id: 0, day: 8, min: 712, who: "You" },
  { id: 1, day: 8, min: 700, who: "You" },
  { id: 2, day: 8, min: 615, who: "Kai" },
  { id: 3, day: 8, min: 542, who: "Mo" },
  { id: 4, day: 7, min: 990, who: "Kai" },
  { id: 5, day: 7, min: 605, who: "You" },
  { id: 6, day: 3, min: 888, who: "Mo" },
  { id: 7, day: 1, min: 540, who: "You" },
];

const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const short = (v: DigVersion) => (v.day === TODAY ? hhmm(v.min) : `Dec ${v.day}`);
const full = (v: DigVersion) => `Dec ${v.day} · ${hhmm(v.min)}`;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const initial = (versions: DigVersion[], count: number) => versions.slice(0, count + 1).map((v) => v.id);

export function DigHistory({ layers = 5, dig = 0, onRestore, versions = DEFAULT_VERSIONS, className }: DigHistoryProps) {
  const uid = useId().replace(/:/g, "");
  const count = clamp(Math.round(layers), 3, versions.length - 1);
  /* order[0] is the current version; the rest lie under it, newest first */
  const [order, setOrder] = useState<number[]>(() => initial(versions, count));
  const [depth, setDepth] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const [lifted, setLifted] = useState(-1);
  const [say, setSay] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const grab = useRef({ startY: 0, offset: 0 });
  const lastDig = useRef(dig);
  const lastCount = useRef(count);

  useEffect(() => {
    if (lastCount.current === count) return;
    lastCount.current = count;
    setOrder(initial(versions, count));
    setDepth(0);
    setDrag(null);
  }, [count]);

  const n = order.length - 1;
  const max = n * PITCH;
  const at = (d: number) => versions[order[d]];
  const optId = (id: number) => `${uid}-o${id}`;

  const preview = (d: number) => {
    const next = clamp(d, 0, n);
    setDepth(next);
    setSay(next === 0 ? `Current, ${full(at(0))}` : `Preview ${full(at(next))}, ${at(next).who}`);
  };

  const restore = (d: number) => {
    if (d < 1 || d > n) return;
    const v = at(d);
    setOrder([v.id, ...order.filter((id) => id !== v.id)]);
    setDepth(0);
    setLifted(v.id);
    setSay(`Restored ${full(v)}`);
    onRestore?.(d);
    /* anticipation dip, overshoot and the aurora that confirms the restore */
    const card = listRef.current?.querySelector<HTMLElement>(`[data-id="${v.id}"]`);
    if (!card || typeof card.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    card.animate(
      [
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(3px) scale(.96)", offset: 0.18 },
        { transform: "translateY(0) scale(1.035)", offset: 0.62 },
        { transform: "translateY(0) scale(1)" },
      ],
      { duration: 560, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    card.firstElementChild?.animate(
      [{ opacity: 0 }, { opacity: 1, offset: 0.22 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }],
      { duration: 900, easing: "ease-in-out" },
    );
  };

  useEffect(() => {
    if (dig === lastDig.current) return;
    lastDig.current = dig;
    preview(depth >= n ? 0 : depth + 1);
  }, [dig]);

  const rawY = (clientY: number) => {
    const r = listRef.current?.getBoundingClientRect();
    return r ? clientY - r.top - ROW / 2 : 0;
  };
  /* 1:1 inside the rail, rubber band past its ends */
  const band = (y: number) => (y < 0 ? y * 0.35 : y > max ? max + (y - max) * 0.35 : y);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { startY: e.clientY, offset: rawY(e.clientY) - depth * PITCH };
    setDrag(depth * PITCH);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag === null) return;
    const y = band(rawY(e.clientY) - grab.current.offset);
    setDrag(y);
    const d = clamp(Math.round(y / PITCH), 0, n);
    if (d !== depth) preview(d);
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (drag === null) return;
    const moved = Math.abs(e.clientY - grab.current.startY) > 6;
    setDrag(null);
    if (moved && depth > 0) restore(depth);
    else if (!moved) preview(depth >= n ? 0 : depth + 1);
  };
  const onCancel = () => {
    setDrag(null);
    preview(0);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => preview(depth + 1),
      ArrowUp: () => preview(depth - 1),
      Home: () => preview(0),
      End: () => preview(n),
      Escape: () => preview(0),
      Enter: () => restore(depth),
      " ": () => restore(depth),
    };
    const run = keys[e.key];
    if (!run) return;
    e.preventDefault();
    if (drag !== null) setDrag(null);
    run();
  };

  const knobY = drag ?? depth * PITCH;

  return (
    <div
      className={`${p}${className ? ` ${className}` : ""}`}
      data-dragging={drag !== null || undefined}
      role="listbox"
      tabIndex={0}
      aria-label="Version history"
      aria-activedescendant={optId(order[depth])}
      onKeyDown={onKey}
    >
      <div ref={listRef} className={`${p}-list`} style={{ height: max + ROW }}>
        {versions.slice(0, n + 1).map((v) => {
          const i = order.indexOf(v.id);
          return (
            <div
              key={v.id}
              className={`${p}-row`}
              style={{
                transform: `translateY(${i * PITCH}px)`,
                transitionDelay: `${i === 0 ? 100 : 100 + i * 35}ms`,
                zIndex: v.id === lifted ? 2 : 1,
              }}
            >
              <div
                role="option"
                id={optId(v.id)}
                aria-selected={i === depth}
                aria-posinset={i + 1}
                aria-setsize={n + 1}
                aria-label={`${full(v)}, ${v.who}`}
                className={`${p}-card`}
                data-id={v.id}
                data-on={(i === depth && i > 0) || undefined}
                data-current={i === 0 || undefined}
                onClick={() => (i === depth ? restore(i) : preview(i))}
              >
                <span className={`${p}-aurora`} />
                <span className={`${p}-dot`} />
                <span className={`${p}-time`}>{short(v)}</span>
                <span className={`${p}-who`}>{v.who}</span>
                {i === depth && i > 0 && <span className={`${p}-go`}>Restore</span>}
              </div>
            </div>
          );
        })}

        <div className={`${p}-rail`} aria-hidden="true">
          <span className={`${p}-fill`} style={{ transform: `scaleY(${clamp(knobY / max, 0, 1).toFixed(4)})` }} />
        </div>
        <div
          className={`${p}-knob`}
          aria-hidden="true"
          style={{ transform: `translateY(${knobY.toFixed(1)}px)` }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onCancel}
        >
          <span className={`${p}-grip`} />
        </div>
      </div>

      <span className={`${p}-sr`} aria-live="polite">{say}</span>
    </div>
  );
}
