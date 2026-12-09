// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./WingspanComparator.css";
import "../../tokens.css";

const P = "maito-wingspan-comparator";

export type WingRow = {
  /** One or two words, shown between the wings. */
  label: string;
  /** Values for option A and option B per month. */
  month: [number, number];
  /** Values per year. Falls back to `month`. */
  year?: [number, number];
  /** Text before the value, e.g. "$". */
  pre?: string;
  /** Text after the value, e.g. " GB". */
  unit?: string;
  /** True when the smaller value wins, e.g. price. */
  lower?: boolean;
};

export type WingData = { a: string; b: string; rows: WingRow[] };
export type WingDataset = "plans" | "phones" | "teams";
export type WingPeriod = "month" | "year";

export const WING_DATASETS: Record<WingDataset, WingData> = {
  plans: {
    a: "Basic",
    b: "Pro",
    rows: [
      { label: "Price", pre: "$", lower: true, month: [9, 29], year: [108, 199] },
      { label: "Seats", month: [3, 10] },
      { label: "Storage", unit: " GB", month: [50, 200] },
      { label: "Support", unit: " h", lower: true, month: [24, 4] },
      { label: "Setup", unit: " min", lower: true, month: [5, 30] },
      { label: "Uptime", unit: "%", month: [99.5, 99.9] },
      { label: "API calls", unit: "k", month: [10, 100], year: [180, 1200] },
      { label: "History", unit: " d", month: [30, 365] },
    ],
  },
  phones: {
    a: "Nova",
    b: "Orbit",
    rows: [
      { label: "Cost", pre: "$", lower: true, month: [33, 42], year: [399, 459] },
      { label: "Battery", unit: " h", month: [22, 28] },
      { label: "Camera", unit: " MP", month: [50, 48] },
      { label: "Weight", unit: " g", lower: true, month: [172, 205] },
      { label: "Storage", unit: " GB", month: [128, 256] },
      { label: "Screen", unit: "″", month: [6.1, 6.7] },
      { label: "Charging", unit: " W", month: [25, 45] },
      { label: "Warranty", unit: " yr", month: [2, 1] },
    ],
  },
  teams: {
    a: "North",
    b: "South",
    rows: [
      { label: "Shipped", month: [42, 38], year: [460, 520] },
      { label: "Bugs", lower: true, month: [6, 9], year: [80, 70] },
      { label: "Reviews", month: [120, 95], year: [1300, 1400] },
      { label: "Uptime", unit: "%", month: [99.9, 99.7] },
      { label: "Incidents", lower: true, month: [1, 3], year: [14, 11] },
      { label: "Velocity", unit: " pts", month: [34, 40], year: [400, 430] },
      { label: "Hires", month: [2, 1], year: [9, 14] },
      { label: "NPS", month: [62, 58], year: [60, 64] },
    ],
  },
};

const fmt = (v: number) => {
  const [int, dec] = String(Math.abs(v)).split(".");
  return (v < 0 ? "−" : "") + int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (dec ? "." + dec : "");
};
const show = (r: WingRow, v: number) => `${r.pre ?? ""}${fmt(v)}${r.unit ?? ""}`;

/* feather length from 0..1: the better value is full, the other is its ratio */
const score = (r: WingRow, v: number, w: number) => {
  const best = r.lower ? Math.min(v, w) : Math.max(v, w);
  if (!best || !v) return MIN_LEN;
  return Math.max(MIN_LEN, r.lower ? best / v : v / best);
};

const MIN_LEN = 0.2;

export type WingspanComparatorProps = {
  /** Preset data set. Ignored when `data` is given. */
  dataset?: WingDataset;
  /** Your own two options and rows. */
  data?: WingData;
  /** Number of criteria (feathers per wing), 3 to 8. */
  criteria?: number;
  /** Which value set to show. */
  period?: WingPeriod;
  /** Largest tilt in degrees. */
  tilt?: number;
  /** Called with the labels of the folded rows. */
  onFold?: (folded: string[]) => void;
  ariaLabel?: string;
  className?: string;
};

export function WingspanComparator({
  dataset = "plans",
  data,
  criteria = 6,
  period = "month",
  tilt = 6,
  onFold,
  ariaLabel = "Two option comparison",
  className,
}: WingspanComparatorProps) {
  const src = data ?? WING_DATASETS[dataset] ?? WING_DATASETS.plans;
  const n = Math.max(1, Math.min(Math.round(criteria), src.rows.length, 8));
  const rows = src.rows.slice(0, n);

  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const [cur, setCur] = useState(0);
  const [said, setSaid] = useState("");
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const first = useRef(true);

  /* a new data set starts with every feather open */
  useEffect(() => { setFolded({}); }, [src]);

  const vals = rows.map((r) => (period === "year" && r.year ? r.year : r.month));
  const lens = rows.map((r, i) => [score(r, vals[i][0], vals[i][1]), score(r, vals[i][1], vals[i][0])]);
  const win = rows.map((r, i) => {
    const [a, b] = vals[i];
    if (a === b) return -1;
    return (r.lower ? a < b : a > b) ? 0 : 1;
  });
  const counted = rows.map((r) => !folded[r.label]);
  const wa = win.filter((w, i) => counted[i] && w === 0).length;
  const wb = win.filter((w, i) => counted[i] && w === 1).length;
  const total = counted.filter(Boolean).length;
  const lean = wa === wb ? 0 : Math.sign(wb - wa) * (0.35 + 0.65 * Math.abs(wb - wa) / Math.max(total, 1));
  const angle = Math.round(lean * Math.max(0, Math.min(tilt, 12)) * 10) / 10;
  const leader = wa === wb ? null : wa > wb ? src.a : src.b;

  /* every new score is announced */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaid(leader ? `${leader} leads ${Math.max(wa, wb)} to ${Math.min(wa, wb)}` : `Tie, ${wa} to ${wb}`);
  }, [wa, wb]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (r: number) => {
    const label = rows[r].label;
    const next = { ...folded, [label]: !folded[label] };
    setFolded(next);
    onFold?.(rows.filter((x) => next[x.label]).map((x) => x.label));
  };

  const go = (r: number) => {
    const rr = (r + n) % n;
    setCur(rr);
    btns.current[rr]?.focus();
  };

  const onKey = (e: KeyboardEvent, r: number) => {
    const k = e.key;
    if (k === "ArrowDown") go(r + 1);
    else if (k === "ArrowUp") go(r - 1);
    else if (k === "Home") go(0);
    else if (k === "End") go(n - 1);
    else return;
    e.preventDefault();
  };

  /* one bar; folded, it slides fully into the label column */
  const bar = (r: number, s: number, off: boolean) => {
    const sign = s === 0 ? 1 : -1;
    const len = lens[r][s];
    return (
      <span className={`${P}-wing ${P}-wing-${s ? "b" : "a"}${!off && win[r] === s ? ` ${P}-win` : ""}`}>
        <span className={`${P}-slide`} style={{ transform: `translateX(${sign * (off ? 100 : (1 - len) * 100)}%)` }}>
          <span className={`${P}-ink`} style={{ "--wc-i": r } as CSSProperties}>
            <span className={`${P}-shape`} />
          </span>
        </span>
      </span>
    );
  };

  return (
    <figure
      className={`${P}${className ? ` ${className}` : ""}`}
      aria-label={ariaLabel}
      style={{ "--wc-tilt": `${angle}deg` } as CSSProperties}
    >
      <div className={`${P}-bird`}>
        {rows.map((row, r) => {
          const off = !!folded[row.label];
          const [va, vb] = vals[r];
          return (
            <button
              key={row.label}
              type="button"
              ref={(el) => { btns.current[r] = el; }}
              className={`${P}-row${off ? ` ${P}-off` : ""}`}
              tabIndex={cur === r ? 0 : -1}
              aria-pressed={!off}
              aria-label={`${row.label}: ${src.a} ${show(row, va)}, ${src.b} ${show(row, vb)}`}
              onKeyDown={(e) => onKey(e, r)}
              onFocus={() => setCur(r)}
              onClick={() => toggle(r)}
            >
              {bar(r, 0, off)}
              <span className={`${P}-rib`} aria-hidden="true">{row.label}</span>
              {bar(r, 1, off)}
            </button>
          );
        })}
      </div>

      <table className={`${P}-sr`}>
        <thead><tr><th>Criterion</th><th>{src.a}</th><th>{src.b}</th></tr></thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={row.label}><td>{row.label}</td><td>{show(row, vals[r][0])}</td><td>{show(row, vals[r][1])}</td></tr>
          ))}
        </tbody>
      </table>
      <p className={`${P}-sr`} aria-live="polite">{said}</p>
    </figure>
  );
}
