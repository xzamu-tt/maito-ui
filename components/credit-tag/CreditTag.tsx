// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./CreditTag.css";
import "../../tokens.css";

export type CreditTagVariant = "name" | "icon";

export type CreditTagProps = {
  /** Pill with the author's name, or a small icon only. */
  variant?: CreditTagVariant;
  /** Who made the image. */
  author?: string;
  /** License shown in the sheet and in the copied credit. */
  license?: string;
};

const Ic = ({ d, className = "" }: { d: string; className?: string }) => (
  <svg className={`maito-credit-tag-ic ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);
const CAMERA = "M4 8h3l1.5-2h7L17 8h3v11H4zM15.5 13a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0z";
const COPY = "M12 9h5a3 3 0 013 3v5a3 3 0 01-3 3h-5a3 3 0 01-3-3v-5a3 3 0 013-3zM5 15V7a2 2 0 012-2h8";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";

export function CreditTag({
  variant = "name",
  author = "Lucia Ramos",
  license = "CC BY 4.0",
}: CreditTagProps) {
  const sheetId = useId();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);

  /* open sheet: focus moves in; Escape or an outside press closes it */
  useEffect(() => {
    if (!open) { setCopied(false); return; }
    copyRef.current?.focus({ preventScroll: true });
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      pillRef.current?.focus({ preventScroll: true });
    };
    const onDown = (e: PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(`Photo: ${author}, ${license}`); } catch { return; }
    setCopied(true);
  };

  const trapTab = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !open) return;
    e.preventDefault();
    (document.activeElement === copyRef.current ? pillRef : copyRef).current?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`maito-credit-tag${open ? " maito-credit-tag-open" : ""}`}
      data-variant={variant}
      onKeyDown={trapTab}
    >
      <button
        ref={pillRef}
        type="button"
        className="maito-credit-tag-pill"
        aria-expanded={open}
        aria-controls={sheetId}
        aria-label={`Credit: ${author}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Ic d={CAMERA} />
        {variant === "name" && <span className="maito-credit-tag-nm" aria-hidden="true">{author}</span>}
      </button>
      <div className="maito-credit-tag-sheet" id={sheetId} role="dialog" aria-label="Image credit">
        <div className="maito-credit-tag-info">
          <b className="maito-credit-tag-author">{author}</b>
          <span className="maito-credit-tag-license">Photo · {license}</span>
        </div>
        <button
          ref={copyRef}
          type="button"
          className={`maito-credit-tag-copy${copied ? " maito-credit-tag-done" : ""}`}
          aria-label="Copy credit"
          tabIndex={open ? 0 : -1}
          onClick={copy}
        >
          <Ic d={COPY} className="maito-credit-tag-ic-copy" />
          <Ic d={CHECK} className="maito-credit-tag-ic-check" />
        </button>
      </div>
      <div className="maito-credit-tag-sr" aria-live="polite">{copied ? "Copied" : ""}</div>
    </div>
  );
}
