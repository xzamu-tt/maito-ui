// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./GlassWordField.css";
import "../../tokens.css";

export type GlassWordLevel = 0 | 1 | 2 | 3 | 4;

export interface GlassWordFieldProps {
  /** Password hides each character as a bead; text shows the letters and accepts a-z, 0-9 and "-". */
  mode?: "password" | "text";
  /** Starting value. The field follows it when it changes. */
  value?: string;
  /** Called on every change with the value and its strength from 0 to 4. */
  onChange?: (value: string, level: GlassWordLevel) => void;
  /** Strength words for levels 0 to 4, announced on change; replaces the mode's words. */
  strengthWords?: string[];
}

const MAX = 24;
const BASE = 44;
const STEP = 28;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export const DEFAULT_STRENGTH_WORDS: Record<"password" | "text", string[]> = {
  password: ["", "Weak", "Fair", "Good", "Strong"],
  text: ["", "Short", "Short", "Good", "Great"],
};

/** Strength from 0 to 4. */
function judge(v: string, mode: "password" | "text"): GlassWordLevel {
  if (!v) return 0;
  if (mode === "text") {
    if (/[^a-z0-9-]/.test(v)) return 1;
    return v.length < 3 ? 1 : v.length < 5 ? 2 : v.length < 8 ? 3 : 4;
  }
  const rules = [v.length >= 10, /[a-z]/.test(v) && /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)];
  const points = rules.filter(Boolean).length + (v.length >= 14 ? 1 : 0);
  let level = [1, 1, 2, 3, 4, 4][points];
  if (v.length < 6) level = 1;
  if (/(.)\1\1/.test(v)) level = Math.max(1, level - 1);
  return level as GlassWordLevel;
}

export function GlassWordField({ mode = "password", value = "", onChange, strengthWords }: GlassWordFieldProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const ctx = useRef<CanvasRenderingContext2D | null>(null);
  const [text, setText] = useState(value.slice(0, MAX));
  const [size, setSize] = useState({ w: 420, h: 112 });
  const [xs, setXs] = useState<number[]>([]);
  const [fs, setFs] = useState(BASE);
  const [caret, setCaret] = useState(0);
  const [wave, setWave] = useState(false);
  const [say, setSay] = useState("");
  const lastLevel = useRef<GlassWordLevel>(0);

  useEffect(() => setText(value.slice(0, MAX)), [value]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const beads = mode === "password";
  const { w, h } = size;

  useIsoLayoutEffect(() => {
    const avail = w - 48;
    if (beads) {
      const step = Math.min(STEP, avail / Math.max(text.length, 1));
      setFs(step * (BASE / STEP));
      setXs(Array.from({ length: text.length + 1 }, (_, i) => i * step));
      return;
    }
    if (!ctx.current) ctx.current = document.createElement("canvas").getContext("2d");
    const c = ctx.current;
    const el = rootRef.current;
    if (!c || !el) return;
    c.font = `600 ${BASE}px ${getComputedStyle(el).fontFamily}`;
    const full = c.measureText(text).width;
    const k = Math.max(0.34, Math.min(1, avail / Math.max(full, 1)));
    setFs(BASE * k);
    setXs(Array.from({ length: text.length + 1 }, (_, i) => c.measureText(text.slice(0, i)).width * k));
  }, [text, beads, w]);

  const level = judge(text, mode);

  useEffect(() => {
    if (level === lastLevel.current) return;
    lastLevel.current = level;
    setWave(level === 4);
    setSay(level ? `Strength: ${((strengthWords ?? DEFAULT_STRENGTH_WORDS[mode])[level] ?? "").toLowerCase()}` : "");
  }, [level, mode]);

  function edit(v: string) {
    const next = v.slice(0, MAX);
    setText(next);
    onChange?.(next, judge(next, mode));
  }

  const ready = xs.length === text.length + 1;
  const glyphs = ready ? Array.from(text) : [];
  const count = glyphs.length;
  const ox = (w - (ready ? xs[text.length] : 0)) / 2;
  const mid = h / 2;
  const base = mid + fs * 0.36;
  // The aurora fills the word from the left as the strength grows.
  const lit = level <= 1 ? 0 : level === 4 ? count : Math.ceil((count * (level - 1)) / 3);
  const caretX = ready ? ox + xs[Math.min(caret, text.length)] : w / 2;

  const shape = (cls: string, i: number, ch: string, fill?: string) =>
    beads ? (
      <circle className={cls} cx={(xs[i + 1] - xs[i]) / 2} cy={mid} r={Math.max(4, fs * 0.22)} fill={fill} />
    ) : (
      <text className={cls} x={0} y={base} fontSize={fs} fill={fill}>
        {ch}
      </text>
    );

  return (
    <div ref={rootRef} className={`maito-glass-word-field${text ? " maito-glass-word-field-filled" : ""}`}>
      <span className="maito-glass-word-field-hint" aria-hidden="true">
        {beads ? "Password" : "Name"}
      </span>
      <svg className="maito-glass-word-field-art" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-aurora`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className="maito-glass-word-field-s0" />
            <stop offset="0.28" className="maito-glass-word-field-s1" />
            <stop offset="0.62" className="maito-glass-word-field-s2" />
            <stop offset="1" className="maito-glass-word-field-s3" />
          </linearGradient>
        </defs>
        {glyphs.map((ch, i) => (
          <g key={i} className="maito-glass-word-field-slot" style={{ transform: `translate(${ox + xs[i]}px, 0px)` }}>
            <g
              className={`maito-glass-word-field-glyph${wave ? " maito-glass-word-field-wave" : ""}`}
              style={{ animationDelay: `${i * 35}ms` }}
              onAnimationEnd={i === count - 1 ? () => setWave(false) : undefined}
            >
              <g className="maito-glass-word-field-drop">
                {shape("maito-glass-word-field-ink", i, ch)}
                {shape(
                  `maito-glass-word-field-lit${i < lit ? " maito-glass-word-field-on" : ""}`,
                  i,
                  ch,
                  `url(#${uid}-aurora)`,
                )}
              </g>
            </g>
          </g>
        ))}
        {ready && (
          <rect
            className="maito-glass-word-field-caret"
            x={1}
            y={mid - fs * 0.45}
            width="2"
            height={fs * 0.9}
            rx="1"
            style={{ transform: `translate(${caretX}px, 0px)` }}
          />
        )}
      </svg>

      <input
        className="maito-glass-word-field-input"
        type={beads ? "password" : "text"}
        aria-label={beads ? "New password" : "Name"}
        autoComplete={beads ? "new-password" : "off"}
        autoCapitalize="none"
        spellCheck={false}
        maxLength={MAX}
        value={text}
        onChange={(e) => {
          edit(e.target.value);
          setCaret(e.target.selectionStart ?? e.target.value.length);
        }}
        onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? text.length)}
        onKeyDown={(e) => {
          if (e.key === "Escape") edit("");
        }}
      />

      <span className="maito-glass-word-field-sr" aria-live="polite">
        {say}
      </span>
    </div>
  );
}
