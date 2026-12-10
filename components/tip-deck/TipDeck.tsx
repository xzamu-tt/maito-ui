// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./TipDeck.css";
import "../../tokens.css";

const P = "maito-tip-deck-";

/* simulated tips */
export const DEFAULT_TIPS = [
  "Never share your login code.",
  "Press ⌘K to search anything.",
  "Sign in with your fingerprint.",
  "Turn on two-step sign in.",
  "Drag a row to reorder it.",
  "Review your open sessions.",
  "Shift-click selects a range.",
  "Pin a view to keep it close.",
];
const MAX = 9;
const LEAVE_MS = 520;

type Tip = { id: number; text: string };
type Leaving = { tip: Tip; kind: "fling" | "throw" | "gone"; dir: number; i: number; to: number; ms: number };
type Drag = { id: number; pid: number; x: number; dx: number; w: number };
type Vars = CSSProperties & Record<`--${string}`, string>;

const make = (seq: number, pool: string[]): Tip => ({ id: seq + 1, text: pool[seq % pool.length] ?? "" });
const fill = (n: number, pool: string[]) => Array.from({ length: n }, (_, i) => make(i, pool));

export type TipDeckProps = {
  /** Tips in the deck on first render. */
  count?: number;
  /** Raise by one to add a tip at the back. */
  add?: number;
  /** Raise by one to remove the last tip. */
  remove?: number;
  /** Tip texts, dealt in order and reused when the deck grows. */
  tips?: string[];
};

export function TipDeck({ count = 5, add = 0, remove = 0, tips = DEFAULT_TIPS }: TipDeckProps) {
  const start = Math.max(0, Math.min(MAX, Math.round(count)));
  const seq = useRef(start);
  const [queue, setQueue] = useState<Tip[]>(() => fill(start, tips));
  const [leaving, setLeaving] = useState<Leaving[]>([]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [status, setStatus] = useState("");
  const [first, setFirst] = useState(start);
  const deckRef = useRef<HTMLDivElement>(null);
  const focusFront = useRef(false);
  const vel = useRef({ v: 0, x: 0, t: 0 });
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const start0 = useRef(start);
  useEffect(() => {
    if (start === start0.current) return;
    start0.current = start;
    seq.current = start;
    setFirst(0);
    setLeaving([]);
    setQueue(fill(start, tips));
  }, [start]);

  const retire = (l: Leaving) => {
    setLeaving(ls => [...ls.filter(x => x.tip.id !== l.tip.id), l]);
    const t = setTimeout(() => {
      timers.current.delete(t);
      setLeaving(ls => ls.filter(x => x.tip.id !== l.tip.id));
    }, LEAVE_MS);
    timers.current.add(t);
  };

  const a0 = useRef(add);
  useEffect(() => {
    if (add === a0.current) return;
    a0.current = add;
    setQueue(q => (q.length >= MAX ? q : [...q, make(seq.current++, tips)]));
  }, [add]);

  const r0 = useRef(remove);
  useEffect(() => {
    if (remove === r0.current) return;
    r0.current = remove;
    const tip = queue[queue.length - 1];
    if (!tip) return;
    retire({ tip, kind: "gone", dir: 1, i: queue.length - 1, to: 0, ms: 0 });
    setQueue(queue.slice(0, -1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remove]);

  const dismiss = (dir: number, thrown?: { to: number; ms: number }) => {
    const tip = queue[0];
    if (!tip) return;
    focusFront.current = !!deckRef.current?.contains(document.activeElement);
    retire({ tip, kind: thrown ? "throw" : "fling", dir, i: 0, to: thrown?.to ?? 0, ms: thrown?.ms ?? 0 });
    const q = queue.slice(1);
    setQueue(q);
    setStatus(q.length ? `${q[0].text} ${q.length === 1 ? "1 tip left." : `${q.length} tips left.`}` : "All caught up.");
  };

  useEffect(() => {
    if (!focusFront.current) return;
    focusFront.current = false;
    deckRef.current?.querySelector<HTMLButtonElement>(`.${P}front .${P}ok`)?.focus({ preventScroll: true });
  }, [queue]);

  const onDown = (e: PointerEvent<HTMLDivElement>, tip: Tip) => {
    if ((e.target as HTMLElement).closest("button") || e.button > 0) return;
    const el = e.currentTarget;
    /* pick the card up where it is, even in the middle of a spring back */
    const at = new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;
    el.setPointerCapture(e.pointerId);
    vel.current = { v: 0, x: e.clientX, t: e.timeStamp };
    setDrag({ id: tip.id, pid: e.pointerId, x: e.clientX - at, dx: at, w: el.offsetWidth });
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const s = vel.current, dt = e.timeStamp - s.t;
    if (dt > 0) vel.current = { v: 0.6 * ((e.clientX - s.x) / dt) + 0.4 * s.v, x: e.clientX, t: e.timeStamp };
    setDrag({ ...drag, dx: e.clientX - drag.x });
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const { dx, w } = drag;
    const v = e.timeStamp - vel.current.t > 80 ? 0 : vel.current.v;
    setDrag(null);
    if (e.type !== "pointerup") return;
    const flick = Math.abs(v) > 0.45 && Math.abs(dx) > 12 && Math.sign(v) === Math.sign(dx);
    if (Math.abs(dx) <= w * 0.35 && !flick) return;
    /* keep the release speed: the faster the throw, the shorter the exit */
    const to = Math.sign(dx) * w * 1.35;
    const ms = Math.max(180, Math.min(380, Math.abs(to - dx) / Math.max(Math.abs(v), 1.1)));
    dismiss(Math.sign(dx), { to, ms: Math.round(ms) });
  };

  const card = (tip: Tip, i: number, leave?: Leaving) => {
    const front = !leave && i === 0;
    const dragging = drag?.id === tip.id;
    const armed = dragging && Math.abs(drag!.dx) > drag!.w * 0.35;
    const cls = [
      `${P}tip`,
      tip.id > first && `${P}enter`,
      front && `${P}front`,
      leave && `${P}${leave.kind}`,
    ].filter(Boolean).join(" ");
    const style: Vars = { "--i": `${i}`, zIndex: leave && leave.kind !== "gone" ? 30 : 20 - i };
    const inner: Vars = {};
    if (leave) inner["--dir"] = `${leave.dir}`;
    if (dragging) inner.transform = `translateX(${drag!.dx}px) rotate(${drag!.dx * 0.04}deg)`;
    if (leave?.kind === "throw") {
      inner.transform = `translateX(${leave.to}px) rotate(${leave.dir * 16}deg)`;
      inner.transition = `transform ${leave.ms}ms cubic-bezier(.22,1,.36,1), opacity ${leave.ms}ms ease-in`;
    }
    return (
      <article key={tip.id} className={cls} data-slot={i < 3 ? i : "x"} style={style} aria-hidden={!front}>
        <div
          className={`${P}card${dragging ? ` ${P}drag` : ""}${armed ? ` ${P}armed` : ""}`}
          style={inner}
          onPointerDown={front ? e => onDown(e, tip) : undefined}
          onPointerMove={front ? onMove : undefined}
          onPointerUp={front ? onUp : undefined}
          onPointerCancel={front ? onUp : undefined}
        >
          <p className={`${P}text`}>{tip.text}</p>
          <button type="button" className={`${P}ok`} tabIndex={front ? 0 : -1} onClick={front ? () => dismiss(1) : undefined}>
            Got it
          </button>
        </div>
      </article>
    );
  };

  /* one list in a stable order, so a card never restarts its motion when the queue changes */
  const cards = [
    ...queue.map((tip, i) => ({ id: tip.id, el: card(tip, i) })),
    ...leaving.map(l => ({ id: l.tip.id, el: card(l.tip, l.i, l) })),
  ].sort((a, b) => a.id - b.id);

  const deckCls = [
    `${P}deck`,
    queue.length === 0 && `${P}none`,
    drag && `${P}pulling`,
    leaving.some(l => l.kind === "fling") && `${P}flinging`,
  ].filter(Boolean).join(" ");
  const pull = drag ? Math.min(1, Math.abs(drag.dx) / (drag.w * 0.6)) : 0;

  return (
    <div className={`${P}root`}>
      <div ref={deckRef} className={deckCls} role="region" aria-label="Tips" style={{ "--pull": pull.toFixed(3) } as Vars}>
        <div className={`${P}empty`} aria-hidden="true">All caught up</div>
        {cards.map(c => c.el)}
      </div>
      <div className={`${P}sr`} role="status" aria-live="polite">{status}</div>
    </div>
  );
}
