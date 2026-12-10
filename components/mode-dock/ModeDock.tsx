// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./ModeDock.css";
import "../../tokens.css";

export type ModeDockProps = {
  /** Which mode is active: 1 reads, 2 listens, 3 watches. */
  active?: number;
  ariaLabel?: string;
  /** Called with the mode id when the active mode changes. */
  onModeChange?: (mode: string) => void;
  /** The modes in the dock. Ids read, listen and watch get a built-in icon; pass `icon` for others. */
  modes?: ModeDockMode[];
  className?: string;
};

export type ModeDockMode = { id: string; label: string; icon?: ReactNode };

export const DEFAULT_MODES: ModeDockMode[] = [
  { id: "read", label: "Read" },
  { id: "listen", label: "Listen" },
  { id: "watch", label: "Watch" },
];

const ICON: Record<string, ReactNode> = {
  read: <><path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z" /><path d="M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z" /></>,
  listen: <><path d="M3 18v-6a9 9 0 0 1 18 0v6" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z" /><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" /></>,
  watch: <><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M10 9l5 3-5 3z" /></>,
};

const indexAt = (n: number, len: number) => Math.max(0, Math.min(len - 1, Math.round(n) - 1));

export function ModeDock({
  active = 1,
  ariaLabel = "Content format",
  onModeChange,
  modes: MODES = DEFAULT_MODES,
  className,
}: ModeDockProps) {
  const [at, setAt] = useState(() => indexAt(active, MODES.length));
  const [notice, setNotice] = useState("");
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const cb = useRef(onModeChange);
  cb.current = onModeChange;
  const mounted = useRef(false);

  useEffect(() => { if (mounted.current) setAt(indexAt(active, MODES.length)); }, [active, MODES.length]);
  useEffect(() => {
    if (mounted.current && MODES[at]) { setNotice(MODES[at].label); cb.current?.(MODES[at].id); }
  }, [at]);
  useEffect(() => { mounted.current = true; }, []);

  const move = (i: number) => { setAt(i); items.current[i]?.focus(); };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k = e.key, n = MODES.length;
    if (k === "ArrowDown" || k === "ArrowRight") { e.preventDefault(); move((at + 1) % n); }
    else if (k === "ArrowUp" || k === "ArrowLeft") { e.preventDefault(); move((at - 1 + n) % n); }
    else if (k === "Home") { e.preventDefault(); move(0); }
    else if (k === "End") { e.preventDefault(); move(n - 1); }
  };

  return (
    <div className={className ? `maito-mode-dock-root ${className}` : "maito-mode-dock-root"}>
      <div className="maito-mode-dock-dock" role="radiogroup" aria-label={ariaLabel} onKeyDown={onKey}>
        {MODES.map((m, i) => (
          <button
            key={m.id}
            ref={(el) => { items.current[i] = el; }}
            type="button"
            className="maito-mode-dock-mode"
            role="radio"
            aria-label={m.label}
            aria-checked={i === at}
            tabIndex={i === at ? 0 : -1}
            style={{ "--md-i": i, "--md-shift": i > at ? 1 : 0 } as CSSProperties}
            onClick={() => setAt(i)}
          >
            <span className="maito-mode-dock-clip">
              <span className="maito-mode-dock-pill"><span className="maito-mode-dock-aurora" /></span>
            </span>
            <span className="maito-mode-dock-knob" />
            <span className="maito-mode-dock-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{m.icon ?? ICON[m.id]}</svg>
            </span>
            <span className="maito-mode-dock-label" aria-hidden="true">{m.label}</span>
          </button>
        ))}
      </div>
      <div className="maito-mode-dock-sr" aria-live="polite">{notice}</div>
    </div>
  );
}

export default ModeDock;
