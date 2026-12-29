// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import "./HeatRingPhoneField.css";
import "../../tokens.css";

const s = {
  root: "maito-heat-ring-phone-field",
  box: "maito-heat-ring-phone-field-box",
  ring: "maito-heat-ring-phone-field-ring",
  off: "maito-heat-ring-phone-field-off",
  lit: "maito-heat-ring-phone-field-lit",
  done: "maito-heat-ring-phone-field-done",
  wave: "maito-heat-ring-phone-field-wave",
  code: "maito-heat-ring-phone-field-code",
  number: "maito-heat-ring-phone-field-number",
  mirror: "maito-heat-ring-phone-field-mirror",
  digit: "maito-heat-ring-phone-field-digit",
  gap: "maito-heat-ring-phone-field-gap",
  ghost: "maito-heat-ring-phone-field-ghost",
  input: "maito-heat-ring-phone-field-input",
  sr: "maito-heat-ring-phone-field-sr",
};

export type PhoneCountry = { iso: string; name: string; code: string; groups: number[] };
export type HeatRingPhoneFieldSize = "compact" | "regular" | "large";
export type PhoneValue = { country: PhoneCountry; digits: string; e164: string; complete: boolean };

export type HeatRingPhoneFieldProps = {
  /** National digits, or a full number with "+" and country code. */
  defaultValue?: string;
  /** Controlled value, same format as defaultValue. */
  value?: string;
  /** ISO code of the starting country. */
  defaultCountry?: string;
  countries?: PhoneCountry[];
  size?: HeatRingPhoneFieldSize;
  disabled?: boolean;
  label?: string;
  onChange?: (value: PhoneValue) => void;
  className?: string;
  style?: CSSProperties;
};

export const COUNTRIES: PhoneCountry[] = [
  { iso: "MX", name: "Mexico", code: "52", groups: [2, 4, 4] },
  { iso: "US", name: "United States", code: "1", groups: [3, 3, 4] },
  { iso: "ES", name: "Spain", code: "34", groups: [3, 3, 3] },
  { iso: "AR", name: "Argentina", code: "54", groups: [2, 4, 4] },
  { iso: "BR", name: "Brazil", code: "55", groups: [2, 5, 4] },
  { iso: "CL", name: "Chile", code: "56", groups: [1, 4, 4] },
  { iso: "CO", name: "Colombia", code: "57", groups: [3, 3, 4] },
  { iso: "PE", name: "Peru", code: "51", groups: [3, 3, 3] },
  { iso: "GB", name: "United Kingdom", code: "44", groups: [4, 6] },
  { iso: "FR", name: "France", code: "33", groups: [1, 2, 2, 2, 2] },
  { iso: "DE", name: "Germany", code: "49", groups: [3, 4, 4] },
  { iso: "IN", name: "India", code: "91", groups: [5, 5] },
  { iso: "JP", name: "Japan", code: "81", groups: [2, 4, 4] },
];

/* ---------- ring geometry: dots every 6px along the pill outline, clockwise from the top-left ---------- */

type Dot = { x: number; y: number };
function ringDots(w: number, h: number): Dot[] {
  const inset = 4;
  const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
  const r = Math.max(0, Math.min((y1 - y0) / 2, (x1 - x0) / 2));
  const sw = x1 - x0 - 2 * r, arc = Math.PI * r;
  const total = 2 * sw + 2 * arc;
  const n = Math.max(12, Math.round(total / 6));
  const cy = y0 + r;
  const out: Dot[] = [];
  for (let i = 0; i < n; i++) {
    let d = (i / n) * total;
    if (d <= sw) { out.push({ x: x0 + r + d, y: y0 }); continue; }
    d -= sw;
    if (d <= arc) { const a = (d / arc) * Math.PI; out.push({ x: x1 - r + r * Math.sin(a), y: cy - r * Math.cos(a) }); continue; }
    d -= arc;
    if (d <= sw) { out.push({ x: x1 - r - d, y: y1 }); continue; }
    const a = ((d - sw) / arc) * Math.PI;
    out.push({ x: x0 + r - r * Math.sin(a), y: cy + r * Math.cos(a) });
  }
  return out;
}

/** Aurora along the ring: haze at the start, orchid, indigo at the far side, and back. */
function aurora(k: number, n: number) {
  const t = 0.2 + 0.8 * (0.5 - 0.5 * Math.cos((k / n) * Math.PI * 2));
  return t < 0.5
    ? `color-mix(in oklab, var(--hrp-haze), var(--hrp-orchid) ${Math.round(t * 200)}%)`
    : `color-mix(in oklab, var(--hrp-orchid), var(--hrp-indigo) ${Math.round((t - 0.5) * 200)}%)`;
}

/* ---------- number formatting ---------- */

const expectedLength = (c: PhoneCountry) => c.groups.reduce((a, b) => a + b, 0);
function format(digits: string, c: PhoneCountry) {
  const out: string[] = [];
  let i = 0;
  for (const g of c.groups) {
    if (i < digits.length) out.push(digits.slice(i, i + g));
    i += g;
  }
  return out.join(" ");
}
function caretAfter(formatted: string, digitCount: number) {
  if (digitCount <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) if (/\d/.test(formatted[i]) && ++seen === digitCount) return i + 1;
  return formatted.length;
}
function detect(digits: string, list: PhoneCountry[]) {
  return [...list].sort((a, b) => b.code.length - a.code.length).find((c) => digits.startsWith(c.code));
}

type State = { iso: string; digits: string };
function parse(raw: string, fallbackIso: string, countries: PhoneCountry[]): State {
  let digits = raw.replace(/\D/g, "");
  let iso = countries.some((c) => c.iso === fallbackIso) ? fallbackIso : countries[0].iso;
  if (raw.trim().startsWith("+")) {
    const hit = detect(digits, countries);
    if (hit) { iso = hit.iso; digits = digits.slice(hit.code.length); }
  }
  const country = countries.find((c) => c.iso === iso) ?? countries[0];
  return { iso, digits: digits.slice(0, expectedLength(country)) };
}

const SPRING = "cubic-bezier(.34,1.56,.64,1)";

export function HeatRingPhoneField({
  defaultValue = "",
  value,
  defaultCountry = "MX",
  countries = COUNTRIES,
  size = "regular",
  disabled = false,
  label = "Phone number",
  onChange,
  className,
  style,
}: HeatRingPhoneFieldProps) {
  const [state, setState] = useState<State>(() => parse(value ?? defaultValue, defaultCountry, countries));
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [live, setLive] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const waveRef = useRef<SVGGElement>(null);
  const caret = useRef<number | null>(null);
  const lastLength = useRef(state.digits.length);
  const lastLit = useRef(0);
  const id = useId();

  const country = countries.find((c) => c.iso === state.iso) ?? countries[0];
  const expected = expectedLength(country);
  const length = state.digits.length;
  const progress = Math.min(1, length / expected);
  const complete = length === expected;
  const phase = complete ? "complete" : length > 0 ? "typing" : "empty";
  const formatted = format(state.digits, country);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      setBox((b) => (b.w === w && b.h === h ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const dots = box.w ? ringDots(box.w, box.h) : [];
  const n = dots.length;
  const litCount = Math.round(progress * n);
  const litFrom = lastLit.current;

  useLayoutEffect(() => {
    if (caret.current === null || !inputRef.current) return;
    const at = caretAfter(formatted, caret.current);
    inputRef.current.setSelectionRange(at, at);
    caret.current = null;
  });

  useEffect(() => {
    if (value === undefined) return;
    const next = parse(value, state.iso, countries);
    if (next.digits !== state.digits || next.iso !== state.iso) setState(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (value !== undefined) return;
    setState((st) => (st.digits ? st : parse("", defaultCountry, countries)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultCountry]);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  useEffect(() => {
    onChangeRef.current?.({ country, digits: state.digits, e164: `+${country.code}${state.digits}`, complete });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.digits, state.iso]);

  // each new digit sends a ripple from the ring's front; the last one makes the field
  // dip, then spring out while the aurora sweeps the ring
  useEffect(() => {
    const grew = length > lastLength.current;
    lastLength.current = length;
    lastLit.current = litCount;
    if (!grew || !n || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (complete) {
      boxRef.current?.animate(
        [
          { transform: "scale(1)", easing: "cubic-bezier(.22,1,.36,1)" },
          { transform: "scale(.975)", offset: 0.22, easing: SPRING },
          { transform: "scale(1.018)", offset: 0.62, easing: "ease-in-out" },
          { transform: "scale(1)" },
        ],
        { duration: 760 },
      );
      return;
    }
    const front = Math.max(0, Math.min(n - 1, litCount - 1));
    const circles = waveRef.current?.children;
    if (!circles) return;
    for (let k = -5; k <= 5; k++) {
      const el = circles[(front + k + n) % n] as SVGElement | undefined;
      el?.animate(
        [{ opacity: 0, transform: "scale(1)" }, { opacity: 0.9, transform: "scale(1.5)" }, { opacity: 0, transform: "scale(1)" }],
        { duration: 600, delay: Math.abs(k) * 35, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    }
  }, [length, litCount, n, complete]);

  const type = (raw: string, caretAt: number) => {
    let before = raw.slice(0, caretAt).replace(/\D/g, "").length;
    let next = parse(raw, state.iso, countries);
    const pasted = raw.trim().startsWith("+");
    if (pasted && next.iso !== state.iso) before = next.digits.length;
    else if (pasted) before = Math.max(0, before - country.code.length);
    else if (next.digits === state.digits && raw.length < formatted.length && before > 0) {
      // backspace over a group gap deletes the digit before it
      next = { ...next, digits: next.digits.slice(0, before - 1) + next.digits.slice(before) };
      before -= 1;
    }
    caret.current = Math.min(before, next.digits.length);
    setLive(true);
    setState(next);
  };

  const left = expected - length;
  const message = complete ? "Complete" : length > 0 ? `${left} ${left === 1 ? "digit" : "digits"} left` : `${country.name} numbers have ${expected} digits`;

  // mirror of the input: typed digits, and the missing digits as faint dots
  const cells: (string | null)[] = [];
  let at = 0;
  country.groups.forEach((g, k) => {
    if (k > 0) cells.push(null);
    for (let j = 0; j < g; j++, at++) cells.push(at < length ? state.digits[at] : "");
  });

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} data-size={size} data-phase={phase} data-live={live || undefined} data-disabled={disabled || undefined} style={style}>
      <div ref={boxRef} className={s.box} onClick={() => inputRef.current?.focus()} style={{ "--hrp-scale": 0.45 + 0.55 * progress } as CSSProperties}>
        <svg className={s.ring} width={box.w} height={box.h} viewBox={`0 0 ${box.w || 1} ${box.h || 1}`} aria-hidden="true">
          <g className={s.off}>{dots.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r={1} />)}</g>
          <g className={s.lit}>
            {dots.map((d, k) => (
              <circle key={k} cx={d.x} cy={d.y} r={2} data-on={k < litCount || undefined} style={{ transitionDelay: k >= litFrom && k < litCount ? `${(k - litFrom) * 12}ms` : "0ms" }} />
            ))}
          </g>
          <g className={s.done}>
            {dots.map((d, k) => (
              <circle key={k} cx={d.x} cy={d.y} r={2} style={{ fill: aurora(k, n), "--hrp-d": `${Math.round(140 + (k / n) * 460)}ms` } as CSSProperties} />
            ))}
          </g>
          <g ref={waveRef} className={s.wave}>{dots.map((d, k) => <circle key={k} cx={d.x} cy={d.y} r={2} />)}</g>
        </svg>

        <span className={s.code} aria-hidden="true">+{country.code}</span>

        <span className={s.number}>
          <span className={s.mirror} aria-hidden="true">
            {cells.map((ch, k) =>
              ch === null ? <span key={k} className={s.gap}> </span> : ch ? <span key={k} className={s.digit}>{ch}</span> : <span key={k} className={s.ghost}>0</span>,
            )}
          </span>
          <input
            ref={inputRef}
            className={s.input}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            aria-label={label}
            aria-describedby={`${id}-msg`}
            disabled={disabled}
            value={formatted}
            onChange={(e) => type(e.target.value, e.target.selectionStart ?? e.target.value.length)}
          />
        </span>
      </div>

      <p id={`${id}-msg`} className={s.sr} aria-live="polite">{message}, +{country.code}</p>
    </div>
  );
}

export default HeatRingPhoneField;
