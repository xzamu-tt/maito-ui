// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./StickerReactions.css";
import "../../tokens.css";

const P = "maito-sticker-reactions-";
const c = (...n: (string | false | undefined)[]) => n.filter(Boolean).map((x) => P + x).join(" ");

export type StickerReactionsSize = "large" | "compact";

export type StickerReactionsProps = {
  /** "large" for a headline-sized sticker, "compact" for a body-sized one. */
  size?: StickerReactionsSize;
  /** Number that adds one reaction from someone else each time it increases. */
  add?: number;
  /** Number that removes one reaction from someone else each time it increases. */
  remove?: number;
  /** Reactions from other people at the start. */
  initialCount?: number;
  className?: string;
};

const HEART = "M16 27C6 20 4 14.5 4 10.8 4 7.2 6.7 5 9.6 5c2.6 0 5 1.6 6.4 4 1.4-2.4 3.8-4 6.4-4C25.3 5 28 7.2 28 10.8 28 14.5 26 20 16 27z";
export const DEFAULT_COUNT = 12;
const LIFT_MS = 130;
const layersOf = (count: number) => (count >= 10 ? 3 : count >= 2 ? 2 : 1);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function StickerReactions({ size = "large", add = 0, remove = 0, initialCount = DEFAULT_COUNT, className }: StickerReactionsProps) {
  const uid = "sr" + useId().replace(/[^A-Za-z0-9_-]/g, "");
  const [others, setOthers] = useState(Math.max(0, Math.round(initialCount)));
  const [mine, setMine] = useState(false);
  const [lift, setLift] = useState(false);
  const [live, setLive] = useState("");

  const armed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(false);
  const lastAdd = useRef(add), lastRemove = useRef(remove);

  const count = others + (mine ? 1 : 0);
  const lay = layersOf(count);
  const digits = [...String(count)];

  useEffect(() => { if (lastAdd.current !== add) { lastAdd.current = add; setOthers((n) => n + 1); } }, [add]);
  useEffect(() => { if (lastRemove.current !== remove) { lastRemove.current = remove; setOthers((n) => Math.max(0, n - 1)); } }, [remove]);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    setLive(`${count} ${count === 1 ? "reaction" : "reactions"}`);
  }, [count]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  /* press peels the sticker up (anticipation); release slaps it down in its new state */
  const land = () => { timer.current = null; setLift(false); setMine((m) => !m); };
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    armed.current = true;
    setLift(true);
  };
  const drop = () => { if (armed.current) { armed.current = false; setLift(false); } };
  const onClick = () => {
    if (timer.current) { clearTimeout(timer.current); land(); }
    if (armed.current || reduced()) { armed.current = false; land(); return; }
    setLift(true);
    timer.current = setTimeout(land, LIFT_MS);
  };

  return (
    <div className={[c("root"), className].filter(Boolean).join(" ")} data-size={size}>
      <svg className={c("sprite")} width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${uid}-g`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" className={c("g0")} />
            <stop offset="0.3" className={c("g1")} />
            <stop offset="0.65" className={c("g2")} />
            <stop offset="1" className={c("g3")} />
          </linearGradient>
        </defs>
      </svg>

      <button
        type="button"
        className={c("btn", mine && "on", lift && "lift")}
        aria-pressed={mine}
        aria-label={`Heart, ${count} ${count === 1 ? "reaction" : "reactions"}`}
        onPointerDown={onPointerDown}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") drop(); }}
        onPointerCancel={drop}
        onClick={onClick}
      >
        <span className={c("stk")} aria-hidden="true">
          {[2, 1, 0].map((n) => (
            <svg key={n} className={c("ly", n < lay && "in")} viewBox="0 0 32 32" style={{ "--n": n } as CSSProperties}>
              <path className={c("edge")} d={HEART} />
              <path className={c("base")} d={HEART} />
              <path className={c("fill")} d={HEART} fill={`url(#${uid}-g)`} />
            </svg>
          ))}
        </span>
        <span className={c("num")} aria-hidden="true">
          {digits.map((d, i) => (
            <span key={digits.length - i} className={c("col")}>
              <span className={c("strip")} style={{ "--d": d, "--i": digits.length - 1 - i } as CSSProperties}>
                {[..."0123456789"].map((n) => <span key={n} className={c("dg")}>{n}</span>)}
              </span>
            </span>
          ))}
        </span>
      </button>

      <span className={c("only")} aria-live="polite">{live}</span>
    </div>
  );
}
