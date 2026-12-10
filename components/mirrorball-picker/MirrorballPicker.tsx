// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./MirrorballPicker.css";
import "../../tokens.css";

export interface MirrorballPickerProps {
  /** How many options are in the row (3 to 12). */
  count?: number;
  /** Increase this number to clear the pick. */
  reset?: number;
  /** Option labels; the first `count` are used. */
  items?: string[];
  /** Called with the picked option. */
  onPick?: (item: string) => void;
  className?: string;
}

export const DEFAULT_ITEMS = ["Fox", "Owl", "Lynx", "Koi", "Wren", "Yak", "Moth", "Elk", "Newt", "Bee", "Crab", "Mole"];
const PULL = 64;
const CORD = 28;
const STIFF = 260;
const DAMP = 14;

/** 1:1 up to the limit, then the cord resists more and more. */
function rubber(raw: number) {
  if (raw < 0) return -8 * (1 - 1 / (-raw / 30 + 1));
  if (raw <= PULL) return raw;
  return PULL + 28 * (1 - 1 / ((raw - PULL) / 50 + 1));
}

export function MirrorballPicker({ count = 8, reset = 0, items = DEFAULT_ITEMS, onPick, className }: MirrorballPickerProps) {
  const n = Math.max(3, Math.min(12, Math.round(count)));
  const labels = Array.from({ length: n }, (_, i) => items[i] ?? DEFAULT_ITEMS[i % DEFAULT_ITEMS.length]);
  const signature = `${reset}|${labels.join("|")}`;

  const [lit, setLit] = useState<number | null>(null);
  const [winner, setWinner] = useState<number | null>(null);
  const [held, setHeld] = useState(false);
  const [busy, setBusy] = useState(false);

  const pullRef = useRef<HTMLButtonElement>(null);
  const cordRef = useRef<HTMLSpanElement>(null);
  const pos = useRef(0);
  const vel = useRef(0);
  const raf = useRef(0);
  const timer = useRef(0);
  const cur = useRef(-1);
  const drag = useRef<{ pid: number; y0: number; max: number; t: number } | null>(null);
  const live = useRef({ labels, onPick });
  live.current = { labels, onPick };

  const paint = () => {
    const p = pos.current;
    if (pullRef.current) pullRef.current.style.transform = `translateY(${p.toFixed(2)}px)`;
    if (cordRef.current) cordRef.current.style.transform = `scaleY(${Math.max(0.2, (CORD + p) / CORD).toFixed(4)})`;
  };

  /** Spring the knob home from wherever it is, with whatever speed it has. */
  const release = () => {
    cancelAnimationFrame(raf.current);
    let last = performance.now();
    const frame = (now: number) => {
      let dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      while (dt > 0) {
        const h = Math.min(dt, 0.004);
        vel.current += (-STIFF * pos.current - DAMP * vel.current) * h;
        pos.current += vel.current * h;
        dt -= h;
      }
      if (Math.abs(pos.current) < 0.3 && Math.abs(vel.current) < 8) {
        pos.current = 0;
        vel.current = 0;
        paint();
        return;
      }
      paint();
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  };

  const land = (i: number) => {
    cur.current = i;
    setLit(null);
    setWinner(i);
    setBusy(false);
    live.current.onPick?.(live.current.labels[i]);
  };

  /** The light hops along the row, slows down and stops on the pick. */
  const hunt = (strength: number) => {
    window.clearTimeout(timer.current);
    const total = live.current.labels.length;
    const target = Math.floor(Math.random() * total);
    setWinner(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      land(target);
      return;
    }
    setBusy(true);
    const from = cur.current >= total ? -1 : cur.current;
    const hops = (1 + Math.round(strength)) * total + ((((target - from) % total) + total) % total);
    let i = 0;
    const step = () => {
      i += 1;
      cur.current = (cur.current + 1) % total;
      setLit(cur.current);
      if (i >= hops) {
        timer.current = window.setTimeout(() => land(target), 180);
        return;
      }
      timer.current = window.setTimeout(step, 50 + 300 * Math.pow(i / hops, 3));
    };
    cur.current = from;
    step();
  };

  useEffect(() => {
    window.clearTimeout(timer.current);
    cur.current = -1;
    setLit(null);
    setWinner(null);
    setBusy(false);
  }, [signature]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(raf.current);
    vel.current = 0;
    drag.current = { pid: e.pointerId, y0: e.clientY - Math.min(pos.current, PULL), max: 0, t: e.timeStamp };
    setHeld(true);
  };

  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    const next = rubber(e.clientY - d.y0);
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    vel.current = vel.current * 0.4 + ((next - pos.current) / dt) * 0.6;
    d.t = e.timeStamp;
    d.max = Math.max(d.max, next);
    pos.current = next;
    paint();
  };

  const onUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    drag.current = null;
    setHeld(false);
    if (e.type === "pointercancel") {
      release();
      return;
    }
    if (d.max < 6) {
      vel.current = 700;
      hunt(0.5);
    } else if (pos.current >= 14) {
      vel.current = Math.max(-1200, Math.min(1200, vel.current));
      hunt(Math.min(1, pos.current / PULL));
    }
    release();
  };

  /** Keyboard and assistive tech: a medium pull. */
  const onClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (e.detail !== 0) return;
    vel.current = 700;
    hunt(0.5);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) release();
    else vel.current = 0;
  };

  return (
    <div className={["maito-mirrorball-picker", className].filter(Boolean).join(" ")}>
      <ul className="maito-mirrorball-picker-row">
        {labels.map((label, i) => (
          <li
            key={i}
            className={["maito-mirrorball-picker-chip", lit === i ? "maito-mirrorball-picker-is-lit" : "", winner === i ? "maito-mirrorball-picker-is-win" : ""].filter(Boolean).join(" ")}
            aria-current={winner === i ? "true" : undefined}
          >
            <span className="maito-mirrorball-picker-ring" aria-hidden="true" />
            <span className="maito-mirrorball-picker-wave" aria-hidden="true" />
            <span className="maito-mirrorball-picker-face">
              <span className="maito-mirrorball-picker-light" aria-hidden="true" />
              <span className="maito-mirrorball-picker-label">{label}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="maito-mirrorball-picker-rig">
        <span ref={cordRef} className="maito-mirrorball-picker-cord" aria-hidden="true" />
        <button
          ref={pullRef}
          type="button"
          className={["maito-mirrorball-picker-pull", held ? "maito-mirrorball-picker-is-held" : "", busy ? "maito-mirrorball-picker-is-busy" : ""].filter(Boolean).join(" ")}
          aria-label="Pull to pick"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={onClick}
        >
          <span className="maito-mirrorball-picker-knob" aria-hidden="true">
            <span className="maito-mirrorball-picker-dot" />
          </span>
        </button>
      </div>
      <span className="maito-mirrorball-picker-status" role="status" aria-live="polite">
        {winner !== null ? `Picked ${labels[winner]}` : ""}
      </span>
    </div>
  );
}

export default MirrorballPicker;
