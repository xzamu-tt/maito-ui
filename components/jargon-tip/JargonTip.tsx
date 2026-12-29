// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./JargonTip.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const c = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).map(n => "maito-jargon-tip-" + n).join(" ");

export type JargonTipVariant = "full" | "compact";

export type JargonTipProps = {
  /** Full tip with an example, or a compact tip with the definition only. */
  variant?: JargonTipVariant;
  /** The word in the text that opens the tip. */
  term?: string;
  /** Full name of the term, first line of the tip. */
  name?: string;
  /** Plain definition. */
  definition?: string;
  /** Worked example, shown in the full variant. */
  example?: string;
  className?: string;
};

export const DEFAULT_TERM = "APR";
export const DEFAULT_NAME = "Annual percentage rate";
export const DEFAULT_DEFINITION = "What the loan costs you in a year, with interest and fees included.";
export const DEFAULT_EXAMPLE = "At 12% you pay $1,200 a year for every $10,000.";

export function JargonTip({
  variant = "full",
  term: TERM = DEFAULT_TERM,
  name: NAME = DEFAULT_NAME,
  definition: SIMPLE = DEFAULT_DEFINITION,
  example: EXAMPLE = DEFAULT_EXAMPLE,
  className,
}: JargonTipProps) {
  const uid = "maito-jargon-tip-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [live, setLive] = useState("");

  const rootRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pinnedRef = useRef(false);
  pinnedRef.current = pinned;

  const show = (pin: boolean) => { clearTimeout(timer.current); setOpen(true); setPinned(pin); };
  const close = () => { clearTimeout(timer.current); setOpen(false); setPinned(false); setLive(""); };
  const later = (fn: () => void, ms: number) => { clearTimeout(timer.current); timer.current = setTimeout(fn, ms); };

  useEffect(() => () => clearTimeout(timer.current), []);

  /* keep the tip inside the screen when the term sits near an edge */
  useEffect(() => {
    const place = () => {
      const root = rootRef.current, tip = root?.querySelector<HTMLElement>(".maito-jargon-tip-tip");
      if (!root || !tip) return;
      const r = root.getBoundingClientRect(), mid = r.left + r.width / 2, half = tip.offsetWidth / 2;
      const max = document.documentElement.clientWidth - 12;
      const shift = Math.max(12 - (mid - half), Math.min(0, max - (mid + half)));
      root.style.setProperty("--jt-shift", `${shift.toFixed(1)}px`);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open, TERM]);

  useEffect(() => {
    if (!open) return;
    const down = (ev: PointerEvent) => {
      if (!rootRef.current?.contains(ev.target as Node)) close();
    };
    const key = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      close();
      btnRef.current?.focus();
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const enter = (touch: boolean) => {
    if (touch) return;
    if (open) clearTimeout(timer.current);
    else later(() => show(false), 250);
  };
  const leave = (touch: boolean) => {
    if (touch) return;
    later(() => { if (!pinnedRef.current) close(); }, 140);
  };

  return (
    <span
      ref={rootRef}
      className={[c("root", open && "open"), className].filter(Boolean).join(" ")}
    >
      <button
        ref={btnRef}
        type="button"
        className={c("term")}
        aria-expanded={open}
        aria-describedby={`${uid}-tip`}
        onPointerEnter={ev => enter(ev.pointerType === "touch")}
        onPointerLeave={ev => leave(ev.pointerType === "touch")}
        onFocus={ev => { if (!open && ev.currentTarget.matches(":focus-visible")) show(false); }}
        onBlur={() => { if (!pinned) close(); }}
        onClick={() => {
          if (open && pinned) { close(); return; }
          show(true);
          setLive(`${NAME}. ${SIMPLE}`);
        }}
      >
        <span className={c("term-t")}>{TERM}</span>
      </button>
      <span
        id={`${uid}-tip`}
        className={c("tip")}
        role="tooltip"
        onPointerEnter={ev => enter(ev.pointerType === "touch")}
        onPointerLeave={ev => leave(ev.pointerType === "touch")}
      >
        <span className={c("card")}>
          <span className={c("arrow")} aria-hidden="true" />
          <span className={c("line", "name")}>{NAME}</span>
          <span className={c("line", "def")}>{SIMPLE}</span>
          {variant !== "compact" && <span className={c("line", "ex")}>{EXAMPLE}</span>}
        </span>
      </span>
      <span className={c("sr")} aria-live="polite">{live}</span>
    </span>
  );
}
