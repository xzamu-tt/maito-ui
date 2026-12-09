// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./CutoutDiff.css";
import "../../tokens.css";

type Status = "open" | "accepted" | "rejected";
type Side = "del" | "ins";

export type CutoutDiffProps = {
  /** Text the change removes. */
  before?: string;
  /** Text the change adds. */
  after?: string;
  /** Bump to reopen the change. */
  reset?: number;
};

const SIDES: Side[] = ["del", "ins"];
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const goneSide = (s: Status): Side | null => (s === "accepted" ? "del" : s === "rejected" ? "ins" : null);

export function CutoutDiff({ before = "within 14 days", after = "at any time", reset = 0 }: CutoutDiffProps) {
  const [status, setStatus] = useState<Status>("open");
  const [pin, setPin] = useState<{ left: number; top: number } | null>(null);
  const [said, setSaid] = useState("");
  const slots = useRef<Record<Side, HTMLSpanElement | null>>({ del: null, ins: null });
  const first = useRef<Record<Side, DOMRect> | null>(null);
  const anims = useRef<Animation[]>([]);

  const go = (next: Status) => {
    if (next === status) return;
    const { del, ins } = slots.current;
    /* where each slip is right now, mid-flight included */
    if (del && ins) first.current = { del: del.getBoundingClientRect(), ins: ins.getBoundingClientRect() };
    const g = goneSide(next);
    const el = g && slots.current[g];
    setPin(el ? { left: el.offsetLeft, top: el.offsetTop } : null);
    setStatus(next);
    setSaid(next === "open" ? "Change reopened" : `Change ${next}`);
  };

  const lastReset = useRef(reset);
  useEffect(() => {
    if (lastReset.current === reset) return;
    lastReset.current = reset;
    go("open");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset]);

  /* the slip that stays glides from where it was to its new place */
  useLayoutEffect(() => {
    const was = first.current;
    first.current = null;
    const busy = anims.current.some((a) => a.playState === "running");
    anims.current.forEach((a) => a.cancel());
    anims.current = [];
    if (!was || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    SIDES.forEach((side) => {
      const el = slots.current[side];
      if (!el || typeof el.animate !== "function") return;
      const r = el.getBoundingClientRect();
      const dx = was[side].left - r.left, dy = was[side].top - r.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      anims.current.push(
        el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], {
          duration: 480,
          delay: busy || status === "open" ? 0 : 110,
          easing: SPRING,
          fill: "backwards",
        }),
      );
    });
  }, [status]);

  const gone = goneSide(status);

  const slip = (side: Side, text: string) => {
    const isGone = gone === side;
    const kept = gone !== null && !isGone;
    const Tag = side;
    return (
      <span
        ref={(el) => { slots.current[side] = el; }}
        className={`maito-cutout-diff-slot${isGone ? " maito-cutout-diff-pinned" : ""}`}
        style={isGone && pin ? { left: pin.left, top: pin.top } : undefined}
      >
        <Tag
          className={`maito-cutout-diff-slip maito-cutout-diff-${side === "del" ? "cut" : "new"}${isGone ? " maito-cutout-diff-gone" : ""}${kept ? " maito-cutout-diff-kept" : ""}`}
          aria-hidden={isGone || undefined}
        >
          <span className="maito-cutout-diff-sr">{side === "del" ? "removed: " : "added: "}</span>
          <span className="maito-cutout-diff-text">{text}</span>
        </Tag>
      </span>
    );
  };

  return (
    <section className="maito-cutout-diff" aria-label="Tracked change">
      <div className="maito-cutout-diff-row">
        {slip("del", before)}
        {slip("ins", after)}
      </div>
      <div className="maito-cutout-diff-acts">
        <button className="maito-cutout-diff-btn" type="button" aria-label="Reject change" aria-pressed={status === "rejected"} onClick={() => go(status === "rejected" ? "open" : "rejected")}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8" /></svg>
        </button>
        <button className="maito-cutout-diff-btn" type="button" aria-label="Accept change" aria-pressed={status === "accepted"} onClick={() => go(status === "accepted" ? "open" : "accepted")}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
        </button>
      </div>
      <p className="maito-cutout-diff-sr" aria-live="polite">{said}</p>
    </section>
  );
}
