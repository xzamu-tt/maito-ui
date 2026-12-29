// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import "./StickerUndoSheet.css";
import "../../tokens.css";

const s = {
  root: "maito-sticker-undo-sheet",
  sticker: "maito-sticker-undo-sheet-sticker",
  slot: "maito-sticker-undo-sheet-slot",
  slotLabel: "maito-sticker-undo-sheet-slot-label",
  paper: "maito-sticker-undo-sheet-paper",
  front: "maito-sticker-undo-sheet-front",
  back: "maito-sticker-undo-sheet-back",
  chip: "maito-sticker-undo-sheet-chip",
  words: "maito-sticker-undo-sheet-words",
  verb: "maito-sticker-undo-sheet-verb",
  obj: "maito-sticker-undo-sheet-obj",
  live: "maito-sticker-undo-sheet-live",
  grip: "maito-sticker-undo-sheet-grip",
};

type Pt = { x: number; y: number };

/* sticker paper size; the CSS uses the same numbers */
const W = 232;
const H = 80;
const REST: Pt = { x: W - 18, y: 18 };
const HOVER: Pt = { x: W - 27, y: 27 };
const SLAP: Pt = { x: W - 50, y: 46 };
const AUTO: Pt = { x: W * 0.3, y: H * 0.95 };
const K = 220;
const C = 18;
const SPRING = "cubic-bezier(.34,1.56,.64,1)";

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── fold geometry: corner C=(W,0) is pulled to P; the fold is the perpendicular bisector of C→P ── */

function clip(sign: number, m: Pt, n: Pt) {
  const box: Pt[] = [{ x: -10, y: -10 }, { x: W + 10, y: -10 }, { x: W + 10, y: H + 10 }, { x: -10, y: H + 10 }];
  const side = (p: Pt) => sign * ((p.x - m.x) * n.x + (p.y - m.y) * n.y);
  const out: Pt[] = [];
  box.forEach((a, i) => {
    const b = box[(i + 1) % box.length];
    const sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  });
  return out.length ? `polygon(${out.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})` : "polygon(0 0)";
}

function fold(p: Pt) {
  const vx = p.x - W, vy = p.y;
  const len = Math.hypot(vx, vy) || 1;
  const n = { x: vx / len, y: vy / len };
  const m = { x: (W + p.x) / 2, y: p.y / 2 };
  const d = { x: -n.y, y: n.x };
  const a = d.x * d.x - d.y * d.y, b = 2 * d.x * d.y, dd = d.y * d.y - d.x * d.x;
  const e = m.x - (a * m.x + b * m.y), f = m.y - (b * m.x + dd * m.y);
  return {
    front: clip(1, m, n),
    back: clip(-1, m, n),
    matrix: `matrix(${a.toFixed(4)}, ${b.toFixed(4)}, ${b.toFixed(4)}, ${dd.toFixed(4)}, ${e.toFixed(1)}, ${f.toFixed(1)})`,
  };
}

const REST_FOLD = fold(REST);
const FRONT_STYLE = { clipPath: REST_FOLD.front };
const BACK_STYLE = { clipPath: REST_FOLD.back, transform: REST_FOLD.matrix };

/** share of the corner-to-corner diagonal the corner has travelled */
const progress = (p: Pt) => ((W - p.x) * W + p.y * H) / (W * W + H * H);

/** keep the corner on the paper; past 80% of the diagonal it rubber-bands */
function bound(raw: Pt): Pt {
  let x = Math.min(raw.x, W - 3);
  let y = Math.max(raw.y, 3);
  const pr = progress({ x, y });
  if (pr > 0.8) {
    const f = (0.8 + (pr - 0.8) * 0.25) / pr;
    x = W - (W - x) * f;
    y = y * f;
  }
  return { x, y };
}

export type StickerUndoSheetProps = {
  /** percent of the diagonal the sticker must be peeled to undo */
  threshold?: number;
  /** Name of the deleted item shown on the sheet. */
  item?: string;
};

export const DEFAULT_ITEM = "old.zip";

export function StickerUndoSheet({ threshold = 45, item = DEFAULT_ITEM }: StickerUndoSheetProps) {
  const [peeled, setPeeled] = useState(false);
  const [armed, setArmed] = useState(false);
  const [live, setLive] = useState("");

  const paper = useRef<HTMLSpanElement>(null);
  const front = useRef<HTMLSpanElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  const sim = useRef({ p: { ...REST }, v: { x: 0, y: 0 }, t: REST, raf: 0, last: 0, auto: false });
  const drag = useRef<{ start: Pt; origin: Pt; moved: boolean; at: number } | null>(null);
  const anim = useRef<Animation | null>(null);
  const peeledRef = useRef(false);
  const armedRef = useRef(false);
  const suppress = useRef(false);
  const limit = useRef(0.45);
  limit.current = (threshold < 20 ? 20 : threshold > 80 ? 80 : threshold) / 100;

  const paint = (p: Pt) => {
    const g = fold(p);
    if (front.current) front.current.style.clipPath = g.front;
    if (back.current) {
      back.current.style.clipPath = g.back;
      back.current.style.transform = g.matrix;
    }
  };

  const arm = (on: boolean) => {
    if (armedRef.current === on) return;
    armedRef.current = on;
    setArmed(on);
  };

  const halt = () => {
    const m = sim.current;
    if (m.raf) cancelAnimationFrame(m.raf);
    m.raf = 0;
    m.auto = false;
  };

  const tick = (now: number) => {
    const m = sim.current;
    const dt = Math.min(0.032, Math.max(0.001, (now - m.last) / 1000));
    m.last = now;
    m.v.x += (-K * (m.p.x - m.t.x) - C * m.v.x) * dt;
    m.v.y += (-K * (m.p.y - m.t.y) - C * m.v.y) * dt;
    const next = { x: m.p.x + m.v.x * dt, y: m.p.y + m.v.y * dt };
    if (next.x > W - 3) { next.x = W - 3; m.v.x = 0; }
    if (next.y < 3) { next.y = 3; m.v.y = 0; }
    m.p = next;
    paint(m.p);
    if (m.auto && progress(m.p) >= Math.max(limit.current, 0.5)) {
      m.raf = 0;
      m.auto = false;
      drop({ x: -64, y: 28 });
      return;
    }
    if (Math.hypot(m.p.x - m.t.x, m.p.y - m.t.y) < 0.3 && Math.hypot(m.v.x, m.v.y) < 4) {
      m.p = { ...m.t };
      m.v = { x: 0, y: 0 };
      paint(m.p);
      m.raf = 0;
      return;
    }
    m.raf = requestAnimationFrame(tick);
  };

  /** spring the corner to a point, continuing from wherever it is */
  const run = (t: Pt, auto = false) => {
    const m = sim.current;
    m.t = t;
    m.auto = auto;
    if (!m.raf) {
      m.last = performance.now();
      m.raf = requestAnimationFrame(tick);
    }
  };

  /** current pose of the paper, so a new move starts where the last one is */
  const pose = () => {
    const el = paper.current;
    if (!el || !anim.current) return null;
    const cs = getComputedStyle(el);
    const p = { transform: cs.transform, opacity: cs.opacity };
    anim.current.cancel();
    anim.current = null;
    return p;
  };

  /** the sticker lets go: a small lift against the fall, then it drops away */
  function drop(dir: Pt) {
    halt();
    arm(false);
    peeledRef.current = true;
    setPeeled(true);
    setLive(`Undid delete ${item}`);
    const el = paper.current;
    if (!el || reduced()) {
      sim.current.p = { ...REST };
      paint(REST);
      return;
    }
    const from = pose() ?? { transform: "none", opacity: "1" };
    const an = el.animate(
      [
        { ...from, easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: `translate(${-dir.x * 0.1}px, ${-dir.y * 0.1 - 7}px) rotate(2deg) scale(1.03)`, opacity: 1, offset: 0.24, easing: "cubic-bezier(.55,0,.9,.5)" },
        { transform: `translate(${dir.x}px, ${dir.y + 150}px) rotate(-36deg) scale(.7)`, opacity: 0 },
      ],
      { duration: 540, fill: "forwards" },
    );
    anim.current = an;
    an.onfinish = () => {
      if (anim.current !== an) return;
      an.cancel();
      anim.current = null;
      sim.current.p = { ...REST };
      sim.current.v = { x: 0, y: 0 };
      paint(REST);
    };
  }

  /** the sticker slaps back on: falls from a lift, squashes, springs flat, corner presses down last */
  const stick = () => {
    peeledRef.current = false;
    setPeeled(false);
    setLive(`Redid delete ${item}`);
    const el = paper.current;
    const m = sim.current;
    if (!el || reduced()) {
      halt();
      m.p = { ...REST };
      paint(REST);
      return;
    }
    const mid = pose();
    if (!mid) {
      m.p = { ...SLAP };
      m.v = { x: 0, y: 0 };
      paint(m.p);
    }
    const from = mid ?? { transform: "translate(0px, -26px) rotate(-7deg) scale(1.16)", opacity: "0" };
    const an = el.animate(
      [
        { ...from, easing: "cubic-bezier(.5,0,.8,.3)" },
        { transform: "translate(0px, 2px) rotate(0deg) scale(.965)", opacity: 1, offset: 0.42, easing: SPRING },
        { transform: "translate(0px, 0px) rotate(0deg) scale(1)", opacity: 1 },
      ],
      { duration: 480 },
    );
    anim.current = an;
    an.onfinish = () => {
      if (anim.current === an) anim.current = null;
    };
    run(REST);
  };

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    suppress.current = false;
    if (peeledRef.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    halt();
    sim.current.v = { x: 0, y: 0 };
    drag.current = { start: { x: e.clientX, y: e.clientY }, origin: { ...sim.current.p }, moved: false, at: e.timeStamp };
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.start.x, dy = e.clientY - d.start.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    const m = sim.current;
    const p = bound({ x: d.origin.x + dx, y: d.origin.y + dy });
    const dt = Math.max(0.008, (e.timeStamp - d.at) / 1000);
    m.v = { x: m.v.x * 0.4 + ((p.x - m.p.x) / dt) * 0.6, y: m.v.y * 0.4 + ((p.y - m.p.y) / dt) * 0.6 };
    d.at = e.timeStamp;
    m.p = p;
    paint(p);
    arm(progress(p) >= limit.current);
  };

  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    suppress.current = true;
    const m = sim.current;
    if (e.type === "pointerup" && progress(m.p) >= limit.current) {
      const cl = (n: number) => Math.max(-110, Math.min(110, n));
      drop({ x: cl(-64 + m.v.x * 0.1), y: cl(28 + m.v.y * 0.1) });
      return;
    }
    arm(false);
    if (reduced()) {
      m.p = { ...REST };
      paint(REST);
      return;
    }
    const sp = Math.hypot(m.v.x, m.v.y);
    if (sp > 1400) m.v = { x: (m.v.x / sp) * 1400, y: (m.v.y / sp) * 1400 };
    run(REST);
  };

  const onClick = () => {
    if (suppress.current) {
      suppress.current = false;
      return;
    }
    if (peeledRef.current) stick();
    else if (reduced()) drop({ x: 0, y: 0 });
    else run(AUTO, true);
  };

  const hover = (on: boolean) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || drag.current || peeledRef.current || sim.current.auto || reduced()) return;
    run(on ? HOVER : REST);
  };

  useEffect(
    () => () => {
      if (sim.current.raf) cancelAnimationFrame(sim.current.raf);
      anim.current?.cancel();
    },
    [],
  );

  return (
    <div className={s.root}>
      <button
        type="button"
        className={s.sticker}
        data-state={peeled ? "peeled" : "stuck"}
        data-armed={armed ? "true" : "false"}
        aria-label={peeled ? `Redo delete ${item}` : `Undo delete ${item}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={hover(true)}
        onPointerLeave={hover(false)}
        onClick={onClick}
      >
        <span className={s.grip} aria-hidden="true" />
        <span className={s.slot} aria-hidden="true">
          <span className={s.slotLabel}>
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path d="M19 12a7 7 0 1 1-2.1-5M19 4v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Redo
          </span>
        </span>
        <span ref={paper} className={s.paper} aria-hidden="true">
          <span ref={front} className={s.front} style={FRONT_STYLE}>
            <span className={s.chip}>
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className={s.words}>
              <span className={s.verb}>Deleted</span>
              <span className={s.obj}>{item}</span>
            </span>
          </span>
          <span ref={back} className={s.back} style={BACK_STYLE} />
        </span>
      </button>
      <span className={s.live} aria-live="polite">
        {live}
      </span>
    </div>
  );
}
