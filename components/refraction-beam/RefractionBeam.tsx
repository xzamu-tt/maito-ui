// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent } from "react";
import "./RefractionBeam.css";
import "../../tokens.css";

const P = "maito-refraction-beam-";
/* stage geometry, in px: the beam leaves the pill and splits at (PX, PY) */
const PX = 112, PY = 100, LEN = 100, GAP = 14, TIP = 14;

export type BeamItem = { label: string; n: number };

export type RefractionBeamProps = {
  /** Which sample data to show. */
  preset?: "inbox" | "storage";
  /** Your own categories; replaces the preset. */
  items?: BeamItem[];
  /** Unit after the numbers, like GB. */
  unit?: string;
  /** How wide the bands fan out, in degrees. */
  spread?: number;
  /** Starts with the bands fanned out. */
  open?: boolean;
  className?: string;
};

const PRESETS: Record<"inbox" | "storage", { items: BeamItem[]; unit: string }> = {
  inbox: { items: [{ label: "Mentions", n: 8 }, { label: "Reviews", n: 5 }, { label: "Replies", n: 3 }, { label: "System", n: 7 }], unit: "" },
  storage: { items: [{ label: "Photos", n: 41 }, { label: "Video", n: 28 }, { label: "Docs", n: 12 }, { label: "Apps", n: 9 }, { label: "Other", n: 4 }], unit: "GB" },
};

export function RefractionBeam({ preset = "inbox", items, unit, spread = 62, open = false, className }: RefractionBeamProps) {
  const base = PRESETS[preset] ?? PRESETS.inbox;
  const data = items ?? base.items;
  const u = unit ?? (items ? "" : base.unit);
  const k = data.length;
  const gid = P + useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const quiet = useRef(false);
  const [pinned, setPinned] = useState(open);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [filter, setFilter] = useState(-1);
  const [live, setLive] = useState("");
  const sel = filter < k ? filter : -1;
  const isOpen = pinned || hover || focus;
  const total = data.reduce((s, it) => s + Math.max(0, it.n), 0);
  const target = sel >= 0 ? Math.max(0, data[sel].n) : total;

  useEffect(() => setPinned(open), [open]);

  /* a tap outside closes a fan that was opened by tapping */
  useEffect(() => {
    if (!pinned || open) return;
    const away = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !rootRef.current?.contains(e.target as Node)) setPinned(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [pinned, open]);

  /* the number rolls from wherever it is to the new target, then the loop stops */
  const [shown, setShown] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const from = cur.current;
    if (from === target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cur.current = target;
      setShown(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 420), e = 1 - Math.pow(1 - p, 3);
      cur.current = from + (target - from) * e;
      setShown(cur.current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  /* fan layout: thickness by share, angles packed so bands never touch */
  const max = Math.max(1, ...data.map((it) => it.n));
  const raw = data.map((it) => 6 + 20 * (Math.max(0, it.n) / max));
  const sum = raw.reduce((s, w) => s + w, 0) + GAP * (k - 1);
  const S = (Math.max(10, Math.min(120, spread)) * Math.PI) / 180;
  const fit = Math.min(1, (S * LEN) / (sum || 1));
  let acc = 0;
  const bands = raw.map((w, i) => {
    const a = k > 1 ? -S / 2 + (S * (acc + w / 2)) / sum : 0;
    acc += w + GAP;
    const r = (w * fit) / 2;
    return {
      deg: ((a * 180) / Math.PI).toFixed(2),
      d: `M0 -0.75L${(LEN - r).toFixed(1)} ${(-r).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(LEN - r).toFixed(1)} ${r.toFixed(1)}L0 0.75Z`,
      x: (PX + Math.cos(a) * (LEN + TIP)).toFixed(1),
      y: (PY + Math.sin(a) * (LEN + TIP)).toFixed(1),
      i,
    };
  });

  const pick = (i: number) => {
    const next = i === sel ? -1 : i;
    setFilter(next);
    setLive(next >= 0 ? `${data[next].label}, ${data[next].n}${u ? " " + u : ""}` : `All, ${total}${u ? " " + u : ""}`);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (!root) return;
    if (e.key === "Escape") {
      if (sel >= 0) return pick(sel);
      quiet.current = true;
      pillRef.current?.focus();
      quiet.current = false;
      setPinned(false);
      setHover(false);
      setFocus(false);
      return;
    }
    if (!isOpen || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const list = Array.from(root.querySelectorAll<HTMLButtonElement>(`.${P}item`));
    if (!list.length) return;
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === "Home" ? 0 : e.key === "End" ? k - 1 : e.key === "ArrowDown" ? Math.min(k - 1, at + 1) : Math.max(0, at - 1);
    e.preventDefault();
    list[to].focus();
  };
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    if (!quiet.current) setFocus(e.target.matches(":focus-visible"));
  };
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setFocus(false);
  };

  return (
    <div
      ref={rootRef}
      className={[P + "root", isOpen ? P + "open" : "", sel >= 0 ? P + "filtered" : "", className].filter(Boolean).join(" ")}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
      onKeyDown={onKey}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <svg className={P + "svg"} viewBox="0 0 320 200" aria-hidden="true">
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={LEN} y2="0">
            <stop offset="0" className={P + "s0"} />
            <stop offset="0.3" className={P + "s1"} />
            <stop offset="0.68" className={P + "s2"} />
            <stop offset="1" className={P + "s3"} />
          </linearGradient>
        </defs>
        <rect className={P + "ray"} x="94" y={PY - 1} width={PX - 94} height="2" rx="1" />
        {bands.map((b) => (
          <g key={b.i} className={P + "band"} style={{ "--mrb-a": `${b.deg}deg`, "--mrb-i": b.i, "--mrb-r": k - 1 - b.i } as CSSProperties}>
            <g className={P + "ribbon" + (sel === b.i ? " " + P + "on" : "")} onClick={() => pick(b.i)}>
              <path className={P + "base"} d={b.d} />
              <path className={P + "aurora"} d={b.d} fill={`url(#${gid})`} />
            </g>
          </g>
        ))}
      </svg>
      {/* finger: the bands sit closer than a fingertip, so a tap anywhere on the fan picks the nearest one */}
      <div
        className={P + "catch"}
        aria-hidden="true"
        onClick={(e) => {
          const y = e.clientY - rootRef.current!.getBoundingClientRect().top;
          pick(bands.reduce((a, b) => (Math.abs(Number(b.y) - y) < Math.abs(Number(a.y) - y) ? b : a)).i);
        }}
      />
      <button
        ref={pillRef}
        type="button"
        className={P + "pill"}
        aria-expanded={isOpen}
        aria-label={`${target}${u ? " " + u : ""} ${sel >= 0 ? data[sel].label : "total"}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onClick={() => setPinned(!isOpen)}
      >
        <span className={P + "num"}>{Math.round(shown)}</span>
        {u ? <span className={P + "unit"}>{u}</span> : null}
      </button>
      <div className={P + "items"} role="group" aria-label="Categories" aria-hidden={!isOpen}>
        {bands.map((b) => (
          <button
            key={b.i}
            type="button"
            className={P + "item"}
            style={{ left: `${b.x}px`, top: `${b.y}px`, "--mrb-i": b.i } as CSSProperties}
            aria-pressed={sel === b.i}
            tabIndex={isOpen ? 0 : -1}
            onClick={() => pick(b.i)}
          >
            <span className={P + "name"}>{data[b.i].label}</span>
            <span className={P + "count"}>{data[b.i].n}</span>
          </button>
        ))}
      </div>
      <span className={P + "sr"} aria-live="polite">{live}</span>
    </div>
  );
}

