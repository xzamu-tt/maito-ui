// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from "react";
import "./GameTrackFormatBar.css";
import "../../tokens.css";

const s = {
  root: "maito-game-track-format-bar",
  cell: "maito-game-track-format-bar-cell",
  fill: "maito-game-track-format-bar-fill",
  glyph: "maito-game-track-format-bar-glyph",
  sr: "maito-game-track-format-bar-sr",
};

export type TrackFormat = "bold" | "italic" | "underline" | "strike" | "code" | "highlight";

export type GameTrackFormatBarSize = "full" | "compact";

export type GameTrackFormatBarProps = {
  /** Applied formats. Pass it to control the bar; leave it out and use defaultValue. */
  value?: TrackFormat[];
  defaultValue?: TrackFormat[];
  onChange?: (value: TrackFormat[]) => void;
  /** Formats shown, in order. */
  formats?: TrackFormat[];
  open?: boolean;
  size?: GameTrackFormatBarSize;
  className?: string;
  style?: CSSProperties;
};

const SPECS: Record<TrackFormat, { label: string; d: string }> = {
  bold: { label: "Bold", d: "M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" },
  italic: { label: "Italic", d: "M10 5h8M6 19h8M15 5 9 19" },
  underline: { label: "Underline", d: "M7 4v7a5 5 0 0 0 10 0V4M5 20h14" },
  strike: { label: "Strikethrough", d: "M16.5 6.5C15.6 5 14 4 12 4 9.2 4 7.2 5.6 7.2 7.8c0 1.6 1 2.6 2.6 3.2M14.5 13c1.5.7 2.3 1.7 2.3 3.1 0 2.3-2.1 3.9-4.8 3.9-2.4 0-4.3-1-5.3-2.8M4 12h16" },
  code: { label: "Code", d: "M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" },
  highlight: { label: "Highlight", d: "M13.5 4.5l6 6-8.5 8.5H5v-6zM3 21.5h9" },
};
const ALL: TrackFormat[] = ["bold", "italic", "underline", "strike", "code", "highlight"];

export function GameTrackFormatBar({
  value,
  defaultValue = ["bold"],
  onChange,
  formats = ALL,
  open = true,
  size = "full",
  className,
  style,
}: GameTrackFormatBarProps) {
  const [own, setOwn] = useState(defaultValue);
  const [said, setSaid] = useState("");
  const active = value ?? own;
  const rootRef = useRef<HTMLDivElement>(null);
  const focusAt = useRef(0);

  if (!open) return null;

  const toggle = (id: TrackFormat) => {
    const on = !active.includes(id);
    const next = on ? [...active, id] : active.filter((f) => f !== id);
    setOwn(next);
    setSaid(`${SPECS[id].label} ${on ? "on" : "off"}`);
    onChange?.(next);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const list = Array.from(rootRef.current?.querySelectorAll<HTMLButtonElement>(`.${s.cell}`) ?? []);
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const to = e.key === "ArrowRight" ? at + 1 : e.key === "ArrowLeft" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? -1 : null;
    if (to === null) return;
    e.preventDefault();
    focusAt.current = (to + list.length) % list.length;
    list.forEach((b, i) => (b.tabIndex = i === focusAt.current ? 0 : -1));
    list[focusAt.current].focus();
  };

  return (
    <div
      ref={rootRef}
      role="toolbar"
      aria-label="Text formatting"
      className={[s.root, className].filter(Boolean).join(" ")}
      data-size={size}
      style={style}
      onKeyDown={onKeyDown}
    >
      {formats.map((id, i) => (
        <button
          key={id}
          type="button"
          className={s.cell}
          aria-pressed={active.includes(id)}
          aria-label={SPECS[id].label}
          tabIndex={i === focusAt.current ? 0 : -1}
          style={{ "--gtf-i": i } as CSSProperties}
          onFocus={() => (focusAt.current = i)}
          onClick={() => toggle(id)}
        >
          <span className={s.fill} aria-hidden="true" />
          <svg className={s.glyph} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={SPECS[id].d} />
          </svg>
        </button>
      ))}
      <span className={s.sr} aria-live="polite">{said}</span>
    </div>
  );
}

export default GameTrackFormatBar;
