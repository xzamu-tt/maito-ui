// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./BlinkCopyField.css";
import "../../tokens.css";

const s = {
  root: "maito-blink-copy-field",
  input: "maito-blink-copy-field-input",
  eye: "maito-blink-copy-field-eye",
  hole: "maito-blink-copy-field-hole",
  pupil: "maito-blink-copy-field-pupil",
  icon: "maito-blink-copy-field-icon",
  sheets: "maito-blink-copy-field-sheets",
  check: "maito-blink-copy-field-check",
  sr: "maito-blink-copy-field-sr",
};

type Status = "idle" | "copied" | "error";

export type BlinkCopyFieldProps = {
  /** Text to copy. */
  value?: string;
  /** Custom copy routine; reject to show the blocked state. Defaults to the clipboard. */
  copy?: (text: string) => Promise<void>;
  /** How long the copied state stays, in ms. */
  resetAfter?: number;
  /** Accessible name of the eye button. */
  copyLabel?: string;
  copiedMessage?: string;
  className?: string;
  style?: CSSProperties;
};

/** Time the eye stays shut before it springs open, in ms. */
const SHUT_MS = 130;

export function BlinkCopyField({
  value = "https://app.example.com/join/inv-4471",
  copy,
  resetAfter = 1600,
  copyLabel = "Copy link",
  copiedMessage = "Copied to clipboard",
  className,
  style,
}: BlinkCopyFieldProps) {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [looking, setLooking] = useState(false);
  const [shut, setShut] = useState(false);
  const [announce, setAnnounce] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const finger = useRef(false);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  useEffect(() => {
    clearTimers();
    setShut(false);
    setStatus("idle");
    setAnnounce("");
  }, [value]);

  const succeed = () => {
    clearTimers();
    setShut(false);
    setStatus("copied");
    setAnnounce(copiedMessage);
    later(() => {
      setStatus("idle");
      setAnnounce("");
    }, resetAfter);
  };

  const fail = () => {
    clearTimers();
    setShut(false);
    setStatus("error");
    const mac = /Mac|iP(hone|ad|od)/.test(navigator.platform);
    setAnnounce(`Copy blocked. Press ${mac ? "Command" : "Control"} C.`);
    const el = inputRef.current;
    if (el) {
      el.focus();
      el.select();
    }
  };

  const writeClipboard = async (text: string) => {
    if (copy) return copy(text);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = inputRef.current;
      if (!el) throw new Error("no field");
      el.select();
      const ok = document.execCommand("copy");
      el.setSelectionRange(0, 0);
      if (!ok) throw new Error("copy blocked");
    }
  };

  const onCopy = () => {
    clearTimers();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = performance.now();
    /* the eye stays shut for at least SHUT_MS, then opens on the result */
    const open = (fn: () => void) => () => {
      const wait = still ? 0 : SHUT_MS - (performance.now() - started);
      if (wait > 0) later(fn, wait);
      else fn();
    };
    if (!still) setShut(true);
    writeClipboard(value).then(open(succeed), open(fail));
  };

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      data-status={status}
      data-look={looking ? "" : undefined}
      style={style}
      onPointerEnter={() => setLooking(true)}
      onPointerLeave={() => setLooking(false)}
    >
      <input
        ref={inputRef}
        id={`${uid}-value`}
        className={s.input}
        value={value}
        readOnly
        spellCheck={false}
        aria-label="Value"
        inputMode="none"
        onPointerDown={(e) => { finger.current = e.pointerType === "touch"; }}
        /* on a phone the whole field is the copy button */
        onClick={(e) => { if (finger.current && status !== "error") { e.currentTarget.blur(); onCopy(); } }}
        onBlur={() => {
          if (status === "error") setStatus("idle");
        }}
        onCopy={() => status === "error" && succeed()}
      />
      <button
        type="button"
        className={s.eye}
        aria-label={copyLabel}
        data-shut={shut ? "" : undefined}
        onClick={onCopy}
        onFocus={() => setLooking(true)}
        onBlur={() => setLooking(false)}
      >
        <span className={s.hole}>
          <span className={s.pupil}>
            <svg className={s.icon} viewBox="0 0 24 24" aria-hidden="true">
              <g className={s.sheets}>
                <rect x="9" y="9" width="11" height="11" rx="3" />
                <path d="M15 5.5V5a1 1 0 0 0-1-1H6a2 2 0 0 0-2 2v8a1 1 0 0 0 1 1h.5" />
              </g>
              <path className={s.check} d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
        </span>
      </button>
      <span className={s.sr} aria-live="polite">
        {announce}
      </span>
    </div>
  );
}

export default BlinkCopyField;
