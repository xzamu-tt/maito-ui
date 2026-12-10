// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./MarginProof.css";
import "../../tokens.css";

const trim = (x: number) => String(Math.round(x * 10) / 10);
const fmt = (k: number) => (k < 0 ? "−" : "") + trim(Math.abs(k)) + "k";
const pctOf = (r: number, g: number, s: number) => {
  const m = Math.round(((r - g - s) / r) * 100);
  return `${m < 0 ? "−" : ""}${Math.abs(m)}%`;
};

export type MarginProofTerms = { revenue: string; goods: string; shipping: string };

export const DEFAULT_TERMS: MarginProofTerms = { revenue: "Revenue", goods: "Goods", shipping: "Shipping" };

export type MarginProofProps = {
  /** Revenue, in thousands. */
  revenue?: number;
  /** Cost of goods, in thousands. */
  goods?: number;
  /** Shipping cost, in thousands. */
  shipping?: number;
  /** Label above the number. */
  label?: string;
  /** Names of the three terms in the formula. */
  terms?: MarginProofTerms;
  /** Show the formula. Pressing the number, `?` and Esc also toggle it. */
  open?: boolean;
  className?: string;
};

export function MarginProof({
  revenue = 48,
  goods = 25,
  shipping = 6,
  label = "Margin",
  terms = DEFAULT_TERMS,
  open = false,
  className,
}: MarginProofProps) {
  const uid = useId();
  const R = Math.max(1, revenue);
  const G = Math.max(0, goods);
  const S = Math.max(0, shipping);

  const [isOpen, setIsOpen] = useState(open);
  const [shown, setShown] = useState<[number, number, number]>([R, G, S]);
  const [said, setSaid] = useState("");
  const cur = useRef<[number, number, number]>([R, G, S]);
  const first = useRef(true);

  const explain = `${label} equals ${terms.revenue.toLowerCase()} minus ${terms.goods.toLowerCase()} minus ${terms.shipping.toLowerCase()}, over ${terms.revenue.toLowerCase()}: ${fmt(R)} minus ${fmt(G)} minus ${fmt(S)}, over ${fmt(R)}`;

  const set = (next: boolean) => {
    setIsOpen(next);
    setSaid(next ? explain : "Proof closed");
  };

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    set(open);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  /* numbers roll from wherever they are now to the new values, then the loop stops */
  useEffect(() => {
    const from = cur.current;
    const to: [number, number, number] = [R, G, S];
    if (from.every((x, i) => x === to[i])) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cur.current = to;
      setShown(to);
      return;
    }
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, (now - t0) / 700);
      const e = 1 - Math.pow(1 - t, 3);
      const val = (t < 1 ? from.map((x, i) => x + (to[i] - x) * e) : to) as [number, number, number];
      cur.current = val;
      setShown(val);
      if (t < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [R, G, S]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "?" && !isOpen) {
      e.preventDefault();
      set(true);
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      set(false);
    }
  };

  const [r, g, s] = shown;
  const i = (n: number) => ({ "--mp-i": n }) as CSSProperties;
  const term = (n: number, value: number, name: string) => (
    <span className="maito-margin-proof-term" style={i(n)}>
      <span className="maito-margin-proof-value">{fmt(value)}</span>
      <span className="maito-margin-proof-name">{name}</span>
    </span>
  );
  const op = (n: number, ch: string) => (
    <span className="maito-margin-proof-op" style={i(n)}>
      {ch}
    </span>
  );

  return (
    <div className={["maito-margin-proof", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className="maito-margin-proof-card"
        data-open={isOpen || undefined}
        aria-expanded={isOpen}
        aria-describedby={`${uid}-note`}
        aria-label={`${label} ${pctOf(R, G, S)}`}
        onClick={() => set(!isOpen)}
        onKeyDown={onKey}
      >
        <span className="maito-margin-proof-head" aria-hidden="true">
          <span className="maito-margin-proof-label">{label}</span>
          <span className="maito-margin-proof-num">{pctOf(r, g, s)}</span>
          <span className="maito-margin-proof-rule" />
        </span>
        <span className="maito-margin-proof-proof" aria-hidden="true">
          {op(0, "(")}
          {term(1, r, terms.revenue)}
          {op(2, "−")}
          {term(3, g, terms.goods)}
          {op(4, "−")}
          {term(5, s, terms.shipping)}
          {op(6, ")")}
          {op(7, "÷")}
          {term(8, r, terms.revenue)}
        </span>
      </button>
      <span id={`${uid}-note`} role="note" className="maito-margin-proof-sr">
        {explain}
      </span>
      <span className="maito-margin-proof-sr" aria-live="polite">
        {said}
      </span>
    </div>
  );
}
