// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import "./SpotlightHandoff.css";
import "../../tokens.css";

const s = {
  root: "maito-spotlight-handoff",
  track: "maito-spotlight-handoff-track",
  thumb: "maito-spotlight-handoff-thumb",
  puck: "maito-spotlight-handoff-puck",
  seat: "maito-spotlight-handoff-seat",
  icon: "maito-spotlight-handoff-icon",
  dim: "maito-spotlight-handoff-dim",
  lit: "maito-spotlight-handoff-lit",
  sr: "maito-spotlight-handoff-sr",
};

export type SpotlightOwner = "agent" | "human";

export type SpotlightHandoffProps = {
  /** Who is in control. Leave empty to let the component keep it. */
  owner?: SpotlightOwner;
  defaultOwner?: SpotlightOwner;
  /** Called when control is handed over. */
  onOwnerChange?: (owner: SpotlightOwner) => void;
  agentName?: string;
  humanName?: string;
  className?: string;
  style?: CSSProperties;
};

const TRAVEL = 96; // px between the two seats, mirrors --sh-w
const STIFFNESS = 260;
const DAMPING = 24;
const KICK = 1.1; // counter-move velocity before a tap handoff
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const sideOf = (o: SpotlightOwner) => (o === "human" ? 1 : 0);
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const band = (p: number) => (p < 0 ? p * 0.3 : p > 1 ? 1 + (p - 1) * 0.3 : p);

const AGENT_PATH = "M12 3c1 4.6 3.4 7 8 8-4.6 1-7 3.4-8 8-1-4.6-3.4-7-8-8 4.6-1 7-3.4 8-8Z";
const HUMAN_PATH = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4 0-7 2-7 4.5V20h14v-1.5c0-2.5-3-4.5-7-4.5Z";

export function SpotlightHandoff({
  owner: ownerProp,
  defaultOwner = "agent",
  onOwnerChange,
  agentName = "Agent",
  humanName = "You",
  className,
  style,
}: SpotlightHandoffProps) {
  const [inner, setInner] = useState<SpotlightOwner>(ownerProp ?? defaultOwner);
  const owner = ownerProp ?? inner;
  const [initial] = useState(() => sideOf(owner));
  const [pressed, setPressed] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const agentRef = useRef<HTMLSpanElement>(null);
  const humanRef = useRef<HTMLSpanElement>(null);
  const pos = useRef({ p: initial, v: 0, target: initial, side: initial });
  const raf = useRef(0);
  const drag = useRef<{ x: number; p: number; t: number; moved: boolean; id: number } | null>(null);
  const swallowClick = useRef(false);

  const apply = () => {
    const el = rootRef.current;
    if (!el) return;
    const { p, v } = pos.current;
    el.style.setProperty("--sh-p", p.toFixed(4));
    el.style.setProperty("--sh-l", Math.min(1, Math.max(0, p)).toFixed(4));
    el.style.setProperty("--sh-s", Math.min(0.16, Math.abs(v) * 0.03).toFixed(4));
    const side = p > 0.5 ? 1 : 0;
    if (side !== pos.current.side) {
      pos.current.side = side;
      if (!reducedMotion()) {
        // Follow-through: the presence receiving the light dips, then springs up.
        (side ? humanRef : agentRef).current?.animate(
          [{ transform: "scale(1)" }, { transform: "scale(.8)", offset: 0.2 }, { transform: "scale(1)" }],
          { duration: 480, easing: SPRING },
        );
      }
    }
  };

  const stop = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  };

  const start = () => {
    stop();
    const st = pos.current;
    if (reducedMotion()) {
      st.p = st.target;
      st.v = 0;
      apply();
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        st.v += (STIFFNESS * (st.target - st.p) - DAMPING * st.v) * h;
        st.p += st.v * h;
      }
      if (Math.abs(st.target - st.p) < 0.001 && Math.abs(st.v) < 0.01) {
        st.p = st.target;
        st.v = 0;
        apply();
        raf.current = 0;
        return;
      }
      apply();
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  // Any owner change (tap, key, drag or the owner prop) springs from where the light is now.
  useEffect(() => {
    const target = sideOf(owner);
    if (pos.current.target === target && pos.current.p === target) return;
    pos.current.target = target;
    if (!drag.current?.moved) start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner]);

  useEffect(() => stop, []);

  const request = (target: SpotlightOwner) => {
    if (target === owner) return;
    setInner(target);
    onOwnerChange?.(target);
  };

  const tap = (target: SpotlightOwner) => {
    if (target === owner) return;
    // Anticipation: a small move away from the destination before the travel.
    pos.current.v += sideOf(target) ? -KICK : KICK;
    request(target);
  };

  const release = (target: SpotlightOwner) => {
    pos.current.target = sideOf(target);
    start();
    request(target);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    swallowClick.current = false; // a finger drag fires no click to consume it
    drag.current = { x: e.clientX, p: pos.current.p, t: e.timeStamp, moved: false, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPressed(true);
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 4) return;
      d.moved = true;
      stop();
      d.p = pos.current.p;
      d.x = e.clientX;
      d.t = e.timeStamp;
      return;
    }
    const st = pos.current;
    const next = band(d.p + dx / TRAVEL);
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    st.v = Math.max(-12, Math.min(12, st.v * 0.4 + ((next - st.p) / dt) * 0.6));
    st.p = next;
    d.t = e.timeStamp;
    apply();
  };

  const endDrag = (e: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setPressed(false);
    if (!d.moved) return;
    swallowClick.current = !cancelled;
    const st = pos.current;
    if (cancelled || e.timeStamp - d.t > 90) st.v = 0;
    const landing = st.p + st.v * 0.15;
    release(cancelled ? owner : landing > 0.5 ? "human" : "agent");
  };

  const onClick = () => {
    if (swallowClick.current) {
      swallowClick.current = false;
      return;
    }
    tap(owner === "agent" ? "human" : "agent");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft" || e.key === "Home") {
      e.preventDefault();
      tap("agent");
    } else if (e.key === "ArrowRight" || e.key === "End") {
      e.preventDefault();
      tap("human");
    } else if (e.key === "Escape" && drag.current?.moved) {
      drag.current = null;
      setPressed(false);
      pos.current.v = 0;
      release(owner);
    }
  };

  const ownerName = owner === "agent" ? agentName : humanName;
  const seats = [
    { key: "agent", name: agentName, path: AGENT_PATH, ref: agentRef },
    { key: "human", name: humanName, path: HUMAN_PATH, ref: humanRef },
  ];

  return (
    <div
      ref={rootRef}
      className={[s.root, className].filter(Boolean).join(" ")}
      style={{ ...style, "--sh-p": initial, "--sh-l": initial } as CSSProperties}
    >
      <button
        type="button"
        className={s.track}
        role="switch"
        aria-checked={owner === "human"}
        aria-label={`Control: ${ownerName}`}
        data-pressed={pressed ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
        onClick={onClick}
        onKeyDown={onKeyDown}
      >
        <span className={s.thumb} aria-hidden="true">
          <span className={s.puck} />
        </span>
        {seats.map((seat) => (
          <span key={seat.key} className={s.seat} data-seat={seat.key} aria-hidden="true">
            <span className={s.dim}>
              <svg className={s.icon} viewBox="0 0 24 24">
                <path d={seat.path} />
              </svg>
              {seat.name}
            </span>
            <span ref={seat.ref} className={s.lit}>
              <svg className={s.icon} viewBox="0 0 24 24">
                <path d={seat.path} />
              </svg>
              {seat.name}
            </span>
          </span>
        ))}
      </button>
      <span className={s.sr} aria-live="polite">
        {ownerName} {owner === "human" ? "have" : "has"} control
      </span>
    </div>
  );
}

export default SpotlightHandoff;
