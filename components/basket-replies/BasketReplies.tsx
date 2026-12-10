// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./BasketReplies.css";
import "../../tokens.css";

export type BasketRepliesQuestion = "format" | "support";

export type BasketRepliesProps = {
  /** Which set of suggested replies is offered. */
  question?: BasketRepliesQuestion;
  /** How many suggested replies are offered, 2 to 4. */
  options?: number;
  /** Counter: each increase clears the reply and deals the chips again. */
  replay?: number;
  /** The question text and replies for each set. */
  questions?: Record<BasketRepliesQuestion, BasketRepliesSet>;
  /** Called with the chosen reply. */
  onReply?: (reply: string) => void;
  className?: string;
};

export type BasketRepliesSet = { text: string; replies: string[] };

export const DEFAULT_QUESTIONS: Record<BasketRepliesQuestion, BasketRepliesSet> = {
  format: { text: "Which format?", replies: ["PDF", "Word", "Both", "Plain text"] },
  support: { text: "What is it about?", replies: ["An order", "A payment", "A return", "Other"] },
};

const WIND_MS = 110;
type Offset = { x: number; y: number };

export function BasketReplies({
  question = "format",
  options = 3,
  replay = 0,
  questions = DEFAULT_QUESTIONS,
  onReply,
  className,
}: BasketRepliesProps) {
  const q = questions[question] ?? questions.format;
  const n = Math.max(2, Math.min(4, Math.round(options)));
  const replies = q.replies.slice(0, n);

  const [chosen, setChosen] = useState<number | null>(null);
  const [open, setOpen] = useState(true);
  const [wind, setWind] = useState<number | null>(null);
  const [dealt, setDealt] = useState(true);
  const [focus, setFocus] = useState(0);
  const [offsets, setOffsets] = useState<Offset[]>([]);
  const [live, setLive] = useState("");

  const group = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef(true);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // Deal the chips again when the set changes or replay increases.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (timer.current) clearTimeout(timer.current);
    setChosen(null);
    setWind(null);
    setOpen(true);
    setFocus(0);
    setLive("");
    setDealt(false);
    let b = 0;
    const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setDealt(true)); });
    return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, [question, n, replay]);

  // Where each chip goes when i is chosen: i to the center, the rest a short way after it.
  const measure = (i: number): Offset[] => {
    const g = group.current;
    if (!g) return [];
    const cx = g.clientWidth / 2, cy = g.clientHeight / 2;
    return replies.map((_, k) => {
      const el = chips.current[k];
      if (!el) return { x: 0, y: 0 };
      const dx = cx - (el.offsetLeft + el.offsetWidth / 2);
      const dy = cy - (el.offsetTop + el.offsetHeight / 2);
      const f = k === i ? 1 : 0.4;
      return { x: Math.round(dx * f), y: Math.round(dy * f) };
    });
  };

  const fold = (i: number) => {
    setWind(null);
    setOffsets(measure(i));
    setOpen(false);
    chips.current[i]?.focus({ preventScroll: true });
  };

  const choose = (i: number) => {
    if (timer.current) clearTimeout(timer.current);
    setChosen(i);
    setFocus(i);
    setLive(`Replied: ${replies[i]}`);
    onReply?.(replies[i]);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { fold(i); return; }
    setWind(i); // anticipation: the chip dips before it travels
    timer.current = setTimeout(() => fold(i), WIND_MS);
  };

  const onChip = (i: number) => {
    if (wind !== null) return;
    if (open) choose(i);
    else if (i === chosen) setOpen(true);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape" && open && chosen !== null && wind === null) {
      e.preventDefault();
      fold(chosen);
      return;
    }
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!d || !open) return;
    e.preventDefault();
    const next = (focus + d + n) % n;
    setFocus(next);
    chips.current[next]?.focus();
  };

  return (
    <div className={["maito-basket-replies", className].filter(Boolean).join(" ")}>
      <div className="maito-basket-replies-chips" ref={group} role="group" aria-label={q.text}>
        {replies.map((text, i) => {
          const isChosen = i === chosen;
          const gone = !open && !isChosen;
          const o = !open ? offsets[i] : undefined;
          const state = !dealt
            ? " maito-basket-replies-undealt"
            : wind === i
              ? " maito-basket-replies-wind"
              : gone
                ? " maito-basket-replies-gone"
                : !open
                  ? " maito-basket-replies-sent"
                  : "";
          return (
            <button
              key={text}
              type="button"
              ref={(el) => { chips.current[i] = el; }}
              className={"maito-basket-replies-chip" + state + (isChosen ? " maito-basket-replies-on" : "")}
              style={{
                "--br-x": `${o?.x ?? 0}px`,
                "--br-y": `${o?.y ?? 0}px`,
                "--br-d": `${(chosen === null ? i : Math.abs(i - chosen)) * 35}ms`,
              } as CSSProperties}
              tabIndex={gone ? -1 : open ? (i === focus ? 0 : -1) : 0}
              aria-hidden={gone || undefined}
              aria-pressed={isChosen}
              onClick={() => onChip(i)}
              onFocus={() => open && setFocus(i)}
              onKeyDown={onKey}
            >
              <span className="maito-basket-replies-body">
                <span className="maito-basket-replies-aurora" aria-hidden="true" />
                <span className="maito-basket-replies-face" aria-hidden="true" />
                <span className="maito-basket-replies-label">{text}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="maito-basket-replies-sr" aria-live="polite">{live}</p>
    </div>
  );
}
