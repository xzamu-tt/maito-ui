// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import "./PeekingDrafts.css";
import "../../tokens.css";

const P = "maito-peeking-drafts";

export type Draft = {
  /** Stable key. */
  id: string;
  /** Short age ("2h", "1d"). */
  when: string;
  /** Text of this version, one entry per line. */
  lines: string[];
};

export type PeekingDraftsProps = {
  /** Newest first. The first draft starts as the current card. */
  drafts?: Draft[];
  /** How many older versions sit behind the card. */
  count?: number;
  /** Title at the top of every sheet. */
  title?: string;
  /** Called with the id of a restored draft. */
  onRestore?: (id: string) => void;
  ariaLabel?: string;
};

export const DEFAULT_DRAFTS: Draft[] = [
  {
    id: "v6",
    when: "now",
    lines: [
      "Ship the new editor",
      "Invite 12 beta teams",
      "Freeze copy on Friday",
      "Demo at 3 pm",
    ],
  },
  {
    id: "v5",
    when: "2h",
    lines: [
      "Ship the new editor",
      "Invite 8 beta teams",
      "Freeze copy on Friday",
      "Demo at 3 pm",
    ],
  },
  {
    id: "v4",
    when: "1d",
    lines: [
      "Ship the editor",
      "Invite 8 beta teams",
      "Freeze copy Thursday",
      "Demo at 3 pm",
    ],
  },
  {
    id: "v3",
    when: "3d",
    lines: [
      "Ship the editor beta",
      "Email the waitlist",
      "Freeze copy Thursday",
      "Demo at noon",
    ],
  },
  {
    id: "v2",
    when: "1w",
    lines: ["Draft the editor", "Email the waitlist", "Pick a launch day"],
  },
  { id: "v1", when: "2w", lines: ["Ideas for launch", "Maybe a beta?"] },
];

const STRIP = 14;
const STIFF = 260;
const DAMP = 24;

/* past the left limit the sheet stretches a little and stops */
const shown = (x: number) => (x < 0 ? -20 * (1 - Math.exp(x / 60)) : x);

type Lift = { id: number; slot: number };
type Drag = {
  id: number;
  slot: number;
  startX: number;
  base: number;
  w: number;
  moved: boolean;
  lastX: number;
  lastT: number;
  v: number;
};

export function PeekingDrafts({
  drafts = DEFAULT_DRAFTS,
  count = 4,
  title = "Launch note",
  onRestore,
  ariaLabel = "Version history",
}: PeekingDraftsProps) {
  const uid = useId();
  const total = Math.min(
    drafts.length,
    Math.max(1, Math.min(Math.round(count), 5)) + 1,
  );
  const initial = useMemo(
    () => Array.from({ length: total }, (_, i) => i),
    [total],
  );
  const [order, setOrder] = useState<number[]>(initial);
  const [lift, setLift] = useState<Lift | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [press, setPress] = useState<number | null>(null);
  const [instant, setInstant] = useState<number | null>(null);
  const [fresh, setFresh] = useState<number | null>(null);
  const [focusSlot, setFocusSlot] = useState(1);
  const [say, setSay] = useState("");

  const deckRef = useRef<HTMLDivElement>(null);
  const pullRef = useRef<HTMLDivElement | null>(null);
  const edgeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const pos = useRef({ x: 0, v: 0 });
  const raf = useRef(0);
  const timer = useRef(0);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    window.clearTimeout(timer.current);
  };

  useEffect(() => {
    stop();
    drag.current = null;
    setOrder(initial);
    setLift(null);
    setPress(null);
  }, [initial, drafts]);

  useEffect(() => stop, []);

  const vnum = (k: number) => drafts.length - k;
  const width = () => deckRef.current?.getBoundingClientRect().width ?? 280;
  /* start pose of a pulled sheet: its left side where its own edge begins */
  const startX = (slot: number, w: number) => w + STRIP * (slot - 1);

  const paint = () => {
    if (pullRef.current)
      pullRef.current.style.transform = `translate3d(${shown(pos.current.x)}px,0,0)`;
  };

  const land = (id: number) => {
    setOrder((o) =>
      o[0] === id ? o : [id, o[0], ...o.slice(1).filter((x) => x !== id)],
    );
    setLift(null);
    setInstant(id);
    setFresh(id);
    setSay(`Restored version ${vnum(id)}`);
    onRestore?.(drafts[id].id);
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => setInstant(null));
    });
  };

  /* spring from the current position and velocity, so a release or a re-grab never snaps */
  const fly = (target: number, done: () => void) => {
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pos.current = { x: target, v: 0 };
      paint();
      done();
      return;
    }
    let last = 0;
    const step = (t: number) => {
      const dt = last ? Math.min(0.032, (t - last) / 1000) : 0.016;
      last = t;
      const p = pos.current;
      p.v += (-STIFF * (p.x - target) - DAMP * p.v) * dt;
      p.x += p.v * dt;
      if (Math.abs(p.x - target) < 0.4 && Math.abs(p.v) < 12) {
        pos.current = { x: target, v: 0 };
        paint();
        done();
        return;
      }
      paint();
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const release = (id: number, slot: number, w: number, restore: boolean) => {
    if (restore) fly(0, () => land(id));
    else fly(startX(slot, w), () => setLift(null));
  };

  /* click or keyboard: push the edge out, then pull the sheet over */
  const restore = (slot: number, wait: number) => {
    if (lift || slot < 1 || slot >= order.length) return;
    const id = order[slot];
    const w = width();
    setPress(slot);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setPress(null);
      pos.current = { x: startX(slot, w), v: 0 };
      setLift({ id, slot });
      release(id, slot, w, true);
    }, wait);
  };

  /* ---------- pointer ---------- */
  const onEdgeDown = (e: ReactPointerEvent<HTMLButtonElement>, slot: number) => {
    if (e.button !== 0 || lift) return;
    window.clearTimeout(timer.current);
    const w = width();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: order[slot],
      slot,
      startX: e.clientX,
      base: startX(slot, w),
      w,
      moved: false,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
    };
    setPress(slot);
  };

  /* grab a sheet that is still flying */
  const onPullDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !lift) return;
    cancelAnimationFrame(raf.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: lift.id,
      slot: lift.slot,
      startX: e.clientX,
      base: pos.current.x,
      w: width(),
      moved: true,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
    };
  };

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    if (!d.moved) {
      if (Math.abs(dx) < 4) return;
      d.moved = true;
      setPress(null);
      setLift({ id: d.id, slot: d.slot });
    }
    const dt = e.timeStamp - d.lastT;
    if (dt > 0) {
      const v = ((e.clientX - d.lastX) / dt) * 1000;
      d.v = d.v * 0.4 + v * 0.6;
      d.lastX = e.clientX;
      d.lastT = e.timeStamp;
    }
    pos.current = { x: Math.min(startX(d.slot, d.w), d.base + dx), v: 0 };
    paint();
  };

  const onUp = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setPress(null);
    if (!d.moved) {
      if (e.type === "pointerup") restore(d.slot, 0);
      return;
    }
    const v = e.timeStamp - d.lastT > 80 ? 0 : d.v;
    pos.current.v = v;
    /* a flick counts: decide with where the sheet is heading */
    const ahead = pos.current.x + v * 0.14;
    release(d.id, d.slot, d.w, e.type === "pointerup" && ahead <= d.w / 2);
  };

  /* ---------- keyboard ---------- */
  const onEdgeKey = (e: KeyboardEvent<HTMLButtonElement>, slot: number) => {
    const last = order.length - 1;
    let to = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      to = slot < last ? slot + 1 : 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      to = slot > 1 ? slot - 1 : last;
    else if (e.key === "Home") to = 1;
    else if (e.key === "End") to = last;
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      restore(slot, 140);
      return;
    }
    if (to > 0) {
      e.preventDefault();
      setFocusSlot(to);
      edgeRefs.current[to]?.focus();
    }
  };

  const sheet = (k: number) => (
    <>
      <div className={`${P}-head`}>
        <span className={`${P}-title`}>{title}</span>
        <span className={`${P}-when`}>{drafts[k].when}</span>
        <span className={`${P}-badge`}>
          <span className={`${P}-dot`} />v{vnum(k)}
        </span>
      </div>
      {drafts[k].lines.map((l, i) => (
        <div className={`${P}-line`} key={i}>
          {l}
        </div>
      ))}
    </>
  );

  return (
    <div
      className={`${P}-root`}
      role="group"
      aria-label={ariaLabel}
      style={
        { "--pd-tail": `${STRIP * (order.length - 1)}px` } as CSSProperties
      }
    >
      <div className={`${P}-deck`} ref={deckRef}>
        {order.map((k, slot) => {
          const cls = [
            `${P}-sheet`,
            slot === 0 && `${P}-current`,
            slot > 0 && !lift && hover === slot && `${P}-hover`,
            slot > 0 && press === slot && `${P}-press`,
            instant === k && `${P}-instant`,
            fresh === k && slot === 0 && `${P}-fresh`,
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <div
              key={drafts[k].id}
              className={cls}
              aria-hidden={slot !== 0}
              style={
                {
                  transform: `translate3d(${STRIP * slot}px,0,0)`,
                  zIndex: slot === 0 ? 30 : 20 - slot,
                  "--pd-d": `${Math.max(0, slot - 1) * 40}ms`,
                } as CSSProperties
              }
            >
              <div className={`${P}-paper`}>{sheet(k)}</div>
            </div>
          );
        })}

        <div className={`${P}-shade`} />

        {lift && (
          <div
            className={`${P}-pull`}
            aria-hidden="true"
            style={{ "--pd-reach": `${STRIP * lift.slot}px` } as CSSProperties}
          >
            <div
              className={`${P}-paper`}
              ref={(el) => {
                pullRef.current = el;
                paint();
              }}
              onPointerDown={onPullDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              {sheet(lift.id)}
            </div>
          </div>
        )}

        <div
          className={`${P}-edges`}
          role="toolbar"
          aria-label="Older versions"
          aria-orientation="vertical"
        >
          {order.slice(1).map((k, i) => {
            const slot = i + 1;
            return (
              <button
                key={slot}
                ref={(el) => {
                  edgeRefs.current[slot] = el;
                }}
                type="button"
                className={`${P}-edge`}
                tabIndex={slot === Math.min(focusSlot, order.length - 1) ? 0 : -1}
                aria-label={`Restore version ${vnum(k)}`}
                aria-describedby={`${uid}-help`}
                style={{ left: `calc(100% + ${STRIP * (slot - 1)}px)` }}
                onPointerEnter={() => setHover(slot)}
                onPointerLeave={() => setHover((h) => (h === slot ? null : h))}
                onPointerDown={(e) => onEdgeDown(e, slot)}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onFocus={() => setFocusSlot(slot)}
                onKeyDown={(e) => onEdgeKey(e, slot)}
              />
            );
          })}
        </div>
      </div>
      <div className={`${P}-chips`} role="group" aria-label="Restore a version">
        {initial.map((k) => (
          <button
            key={k}
            type="button"
            className={`${P}-chip`}
            aria-pressed={order[0] === k}
            onClick={() => restore(order.indexOf(k), 0)}
          >
            v{vnum(k)}
          </button>
        ))}
      </div>
      <span id={`${uid}-help`} hidden>
        Drag left or press Enter to restore.
      </span>
      <span className={`${P}-sr`} aria-live="polite">
        {say}
      </span>
    </div>
  );
}
