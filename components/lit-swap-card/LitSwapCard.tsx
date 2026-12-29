// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./LitSwapCard.css";
import "../../tokens.css";

const p = "maito-lit-swap-card";

export type Currency = { code: string; symbol: string; name: string; perUsd: number; decimals: number };

export const DEFAULT_CURRENCIES: Currency[] = [
  { code: "USD", symbol: "$", name: "US dollars", perUsd: 1, decimals: 2 },
  { code: "EUR", symbol: "€", name: "euros", perUsd: 0.9214, decimals: 2 },
  { code: "GBP", symbol: "£", name: "pounds", perUsd: 0.7861, decimals: 2 },
  { code: "JPY", symbol: "¥", name: "yen", perUsd: 151.42, decimals: 0 },
  { code: "MXN", symbol: "$", name: "pesos", perUsd: 17.08, decimals: 2 },
  { code: "CAD", symbol: "$", name: "Canadian dollars", perUsd: 1.3612, decimals: 2 },
  { code: "CHF", symbol: "₣", name: "francs", perUsd: 0.8832, decimals: 2 },
  { code: "BTC", symbol: "₿", name: "bitcoin", perUsd: 0.0000105, decimals: 6 },
];

const STIFFNESS = 210;
const DAMPING = 20;
const LEAN = 0.07;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const fmt = (n: number, d: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export type LitSwapCardProps = {
  /** Currency you pay with */
  from?: string;
  /** Currency you receive */
  to?: string;
  /** Amount you pay */
  amount?: number;
  currencies?: Currency[];
  onChange?: (v: { pay: number; payCurrency: string; get: number; getCurrency: string }) => void;
};

/** Digits keep their place counted from the right, so each column rolls to its new digit. */
function Roll({ text }: { text: string }) {
  const chars = text.split("");
  return (
    <span className={`${p}-num`} aria-hidden="true">
      {chars.map((ch, i) => {
        const fromRight = chars.length - 1 - i;
        if (ch < "0" || ch > "9") return <span key={`s${fromRight}`}>{ch}</span>;
        return (
          <span key={`d${fromRight}`} className={`${p}-col`}>
            <span className={`${p}-reel`} style={{ "--d": ch, "--i": fromRight } as CSSProperties}>
              {DIGITS.map(n => (
                <span key={n} className={`${p}-cell`}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function LitSwapCard({
  from = "USD",
  to = "EUR",
  amount = 1250,
  currencies = DEFAULT_CURRENCIES,
  onChange,
}: LitSwapCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [said, setSaid] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const spring = useRef({ x: 0, v: 0, target: 0 });
  const raf = useRef(0);
  const byTouch = useRef(false);

  const cur = (code: string) => currencies.find(c => c.code === code) ?? currencies[0];
  const pay = cur(flipped ? to : from);
  const get = cur(flipped ? from : to);
  const getValue = amount * (get.perUsd / pay.perUsd);

  useEffect(() => {
    onChange?.({ pay: amount, payCurrency: pay.code, get: getValue, getCurrency: get.code });
  }, [flipped, amount, from, to]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const paint = () => {
    const el = rootRef.current;
    if (!el) return;
    const x = spring.current.x;
    el.style.setProperty("--p", x.toFixed(4));
    el.style.setProperty("--k", Math.sin(Math.min(1, Math.max(0, x)) * Math.PI).toFixed(4));
  };

  /** Moves the swap toward `target` from wherever it is now, keeping its velocity. */
  const goTo = (target: number) => {
    const m = spring.current;
    m.target = target;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      m.x = Math.round(target);
      m.v = 0;
      return paint();
    }
    if (raf.current) return;
    let last = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.032, last ? (t - last) / 1000 : 0.016) / 2;
      last = t;
      for (let i = 0; i < 2; i++) {
        m.v += (-STIFFNESS * (m.x - m.target) - DAMPING * m.v) * dt;
        m.x += m.v * dt;
      }
      if (Math.abs(m.x - m.target) < 0.0005 && Math.abs(m.v) < 0.005) {
        m.x = m.target;
        m.v = 0;
        raf.current = 0;
        return paint();
      }
      paint();
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const lean = () => goTo(flipped ? 1 + LEAN : -LEAN);
  const rest = () => goTo(flipped ? 1 : 0);
  const invert = () => {
    const next = !flipped;
    setFlipped(next);
    setSaid(`Now you pay ${cur(next ? to : from).code} and get ${cur(next ? from : to).code}`);
    goTo(next ? 1 : 0);
  };

  const row = (label: string, c: Currency, value: number) => {
    const shown = fmt(value, c.decimals);
    return (
      <div className={`${p}-row`}>
        <span className={`${p}-label`}>{label}</span>
        <span className={`${p}-sr`}>
          {shown} {c.name}
        </span>
        <Roll text={shown} />
      </div>
    );
  };

  const pill = (c: Currency, side: "a" | "b") => (
    <span className={`${p}-pill ${p}-pill-${side}`} aria-hidden="true">
      <span className={`${p}-symbol`}>{c.symbol}</span>
      {c.code}
    </span>
  );

  return (
    <div
      className={p}
      ref={rootRef}
      style={{ "--p": 0, "--k": 0 } as CSSProperties}
      onPointerDown={e => { byTouch.current = e.pointerType === "touch"; }}
      onClick={e => {
        /* under a thumb the whole card inverts; the button stays the labelled control */
        if (byTouch.current && !(e.target as Element).closest("button")) invert();
        byTouch.current = false;
      }}
    >
      {row("You get", get, getValue)}
      {row("You pay", pay, amount)}
      {pill(cur(to), "a")}
      {pill(cur(from), "b")}
      <span className={`${p}-glow`} aria-hidden="true" />
      <button
        type="button"
        className={`${p}-flip`}
        aria-label="Invert exchange"
        aria-pressed={flipped}
        onPointerDown={lean}
        onPointerLeave={rest}
        onPointerCancel={rest}
        onKeyDown={e => {
          if (e.key === " " && !e.repeat) lean();
        }}
        onBlur={rest}
        onClick={invert}
      >
        <svg className={`${p}-icon`} viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <path d="M7 16V4M7 4 4 7M7 4l3 3M13 4v12M13 16l-3-3M13 16l3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <span className={`${p}-sr`} aria-live="polite">
        {said}
      </span>
    </div>
  );
}

export default LitSwapCard;
