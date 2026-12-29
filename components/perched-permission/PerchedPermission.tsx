// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useReducer, useRef } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from "react";
import "./PerchedPermission.css";
import "../../tokens.css";

const s = {
  root: "maito-perched-permission",
  perch: "maito-perched-permission-perch",
  pill: "maito-perched-permission-pill",
  mark: "maito-perched-permission-mark",
  aurora: "maito-perched-permission-aurora",
  check: "maito-perched-permission-check",
  sheet: "maito-perched-permission-sheet",
  title: "maito-perched-permission-title",
  reason: "maito-perched-permission-reason",
  actions: "maito-perched-permission-actions",
  allow: "maito-perched-permission-allow",
  dismiss: "maito-perched-permission-dismiss",
  sr: "maito-perched-permission-sr",
};

export type PermissionStatus = "prompt" | "granted" | "denied" | "blocked";

export type PerchedPermissionProps = {
  /** Name of the resource the pill asks for. */
  resource?: string;
  /** One short line on why the permission is needed. */
  reason?: string;
  allowLabel?: string;
  dismissLabel?: string;
  /** The system already blocked the permission: the pill refuses to open. */
  blocked?: boolean;
  /** Runs on Allow. Return false (or resolve false) when the system refuses. */
  onAllow?: () => boolean | void | Promise<boolean | void>;
  onStatusChange?: (status: PermissionStatus) => void;
  className?: string;
  style?: CSSProperties;
};

export type PerchedPermissionHandle = {
  /** Opens the sheet, or replays the pill's answer when it is already settled. */
  ask: () => void;
  reset: () => void;
};

type Phase = "idle" | "open" | "waiting" | "denied" | "blocked" | "granted";
type Move = "land" | "catch" | "nudge";
type State = { phase: Phase; move: Move; pulse: number };
type Action = { type: "press" } | { type: "fold" } | { type: "wait" } | { type: "deny" } | { type: "grant" } | { type: "block" } | { type: "reset" };

function reducer(state: State, action: Action): State {
  const { phase, pulse } = state;
  switch (action.type) {
    case "press":
      if (phase === "idle" || phase === "denied") return { ...state, phase: "open" };
      if (phase === "open") return { phase: "denied", move: "catch", pulse: pulse + 1 };
      if (phase === "granted") return { ...state, move: "land", pulse: pulse + 1 };
      if (phase === "blocked") return { ...state, move: "nudge", pulse: pulse + 1 };
      return state;
    case "fold":
      return phase === "open" ? { ...state, phase: "idle" } : state;
    case "wait":
      return phase === "open" ? { ...state, phase: "waiting" } : state;
    case "deny":
      return phase === "open" ? { phase: "denied", move: "catch", pulse: pulse + 1 } : state;
    case "grant":
      return phase === "waiting" ? { phase: "granted", move: "land", pulse: pulse + 1 } : state;
    case "block":
      return phase === "granted" || phase === "blocked" ? state : { phase: "blocked", move: "nudge", pulse: phase === "idle" ? pulse : pulse + 1 };
    case "reset":
      return { ...state, phase: "idle" };
  }
}

const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const MOVES: Record<Move, { frames: Keyframe[]; duration: number; delay: number; easing: string }> = {
  // The pill dips as the sheet folds into it, overshoots, then rests.
  land: {
    frames: [{ transform: "scale(1)" }, { transform: "scale(.93)", offset: 0.28 }, { transform: "scale(1.06)", offset: 0.62 }, { transform: "scale(1)" }],
    duration: 520,
    delay: 110,
    easing: "ease-in-out",
  },
  catch: {
    frames: [{ transform: "translateY(0)" }, { transform: "translateY(3px)", offset: 0.35 }, { transform: "translateY(0)" }],
    duration: 420,
    delay: 110,
    easing: SPRING,
  },
  nudge: {
    frames: [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "translateX(-1px)" }, { transform: "translateX(0)" }],
    duration: 320,
    delay: 0,
    easing: "ease-in-out",
  },
};

const statusOf = (phase: Phase): PermissionStatus =>
  phase === "granted" || phase === "denied" || phase === "blocked" ? phase : "prompt";

export const PerchedPermission = forwardRef<PerchedPermissionHandle, PerchedPermissionProps>(function PerchedPermission(
  {
    resource = "Camera",
    reason = "Scan receipts without typing them.",
    allowLabel = "Allow",
    dismissLabel = "Not now",
    blocked = false,
    onAllow,
    onStatusChange,
    className,
    style,
  },
  ref,
) {
  const [state, dispatch] = useReducer(reducer, { phase: blocked ? "blocked" : "idle", move: "catch", pulse: 0 });
  const { phase } = state;
  const perchRef = useRef<HTMLSpanElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const allowRef = useRef<HTMLButtonElement>(null);
  const onAllowRef = useRef(onAllow);
  onAllowRef.current = onAllow;
  const id = useId();

  const ask = useCallback(() => dispatch({ type: "press" }), []);
  useImperativeHandle(ref, () => ({ ask, reset: () => dispatch({ type: blocked ? "block" : "reset" }) }), [ask, blocked]);

  const wasBlocked = useRef(blocked);
  useEffect(() => {
    if (wasBlocked.current === blocked) return;
    wasBlocked.current = blocked;
    dispatch({ type: blocked ? "block" : "reset" });
  }, [blocked]);

  const status = statusOf(phase);
  const statusRef = useRef(status);
  useEffect(() => {
    if (statusRef.current === status) return;
    statusRef.current = status;
    onStatusChange?.(status);
  }, [status, onStatusChange]);

  // The pill answers each result with one short move.
  useEffect(() => {
    const perch = perchRef.current;
    if (!state.pulse || !perch || typeof perch.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { frames, ...timing } = MOVES[state.move];
    const anim = perch.animate(frames, timing);
    return () => anim.cancel();
  }, [state.pulse, state.move]);

  const open = phase === "open" || phase === "waiting";
  const rootRef = useRef<HTMLSpanElement>(null);
  // A pill near the screen edge would push the sheet off it: slide the sheet back inside.
  useEffect(() => {
    const root = rootRef.current;
    const sheet = sheetRef.current;
    if (!open || !root || !sheet) return;
    const box = root.getBoundingClientRect();
    const left = box.left + box.width / 2 - sheet.offsetWidth / 2;
    const max = document.documentElement.clientWidth - 8 - sheet.offsetWidth;
    sheet.style.setProperty("--pp-shift", `${Math.max(8, Math.min(left, max)) - left}px`);
  }, [open]);

  // A tap outside folds the sheet unanswered. A scroll ends in pointercancel, so it leaves the sheet open.
  useEffect(() => {
    if (phase !== "open") return;
    const out = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) dispatch({ type: "fold" });
    };
    document.addEventListener("pointerup", out);
    return () => document.removeEventListener("pointerup", out);
  }, [phase]);

  // Focus follows the sheet: Allow when it opens, the pill when it folds.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    if (open) allowRef.current?.focus({ preventScroll: true });
    else if (sheetRef.current?.contains(document.activeElement) || document.activeElement === document.body) pillRef.current?.focus({ preventScroll: true });
  }, [open]);

  const allow = async () => {
    dispatch({ type: "wait" });
    let ok: boolean | void = true;
    try {
      ok = await onAllowRef.current?.();
    } catch {
      ok = false;
    }
    dispatch({ type: ok === false ? "block" : "grant" });
  };

  const onSheetKey = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape" && phase === "open") {
      e.stopPropagation();
      dispatch({ type: "deny" });
    }
  };

  const word = status === "granted" ? "on" : status === "denied" ? "off" : status === "blocked" ? "blocked" : "";
  const live = status === "granted" ? `${resource} allowed` : status === "denied" ? `${resource} denied` : status === "blocked" ? `${resource} blocked in system settings` : "";

  return (
    <span ref={rootRef} className={className ? `${s.root} ${className}` : s.root} style={style} data-phase={phase}>
      <span ref={perchRef} className={s.perch}>
        <button
          ref={pillRef}
          type="button"
          className={s.pill}
          aria-expanded={open}
          aria-controls={`${id}-s`}
          aria-disabled={phase === "blocked" || undefined}
          onClick={ask}
        >
          <span className={s.mark} aria-hidden="true">
            <span className={s.aurora} />
            <svg className={s.check} viewBox="0 0 16 16" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4.6 8.4l2.3 2.3 4.6-5" />
            </svg>
          </span>
          {word ? `${resource} ${word}` : resource}
        </button>
      </span>

      <div
        ref={sheetRef}
        id={`${id}-s`}
        className={s.sheet}
        role="dialog"
        aria-modal="false"
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-r`}
        onKeyDown={onSheetKey}
      >
        <span id={`${id}-t`} className={s.title}>
          {resource}
        </span>
        <span id={`${id}-r`} className={s.reason}>
          {reason}
        </span>
        <span className={s.actions}>
          <button ref={allowRef} type="button" className={s.allow} onClick={allow} disabled={phase !== "open"}>
            {allowLabel}
          </button>
          <button type="button" className={s.dismiss} onClick={() => dispatch({ type: "deny" })} disabled={phase !== "open"}>
            {dismissLabel}
          </button>
        </span>
      </div>

      <span className={s.sr} aria-live="polite">
        {live}
      </span>
    </span>
  );
});

export default PerchedPermission;
