// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./ConstellationSearch.css";
import "../../tokens.css";

type Vars = CSSProperties & Record<`--${string}`, string>;
type Doc = { id: number; g: number; title: string; x: number; y: number };

/* simulated library: six groups of six documents, scattered with a fixed seed */
export type ConstellationGroup = { name: string; at: [number, number]; items: string[] };

export const DEFAULT_GROUPS: ConstellationGroup[] = [
  { name: "Pricing", at: [0.13, 0.28], items: ["Pricing guide", "Enterprise tiers", "Discount policy", "Annual plans", "Free trial limits", "Pricing FAQ"] },
  { name: "Onboarding", at: [0.43, 0.16], items: ["Welcome checklist", "First project setup", "Invite your team", "Import data", "Onboarding emails", "Product tour"] },
  { name: "Security", at: [0.78, 0.24], items: ["SSO setup", "Two-factor auth", "Audit log", "Data retention", "Access roles", "Security review"] },
  { name: "API", at: [0.24, 0.76], items: ["API keys", "Rate limits", "Webhooks", "REST reference", "SDK quickstart", "Pagination"] },
  { name: "Design system", at: [0.57, 0.62], items: ["Color tokens", "Type scale", "Icon set", "Button variants", "Spacing grid", "Dark mode"] },
  { name: "Billing", at: [0.87, 0.74], items: ["Invoices", "Payment methods", "Refund policy", "Tax settings", "Usage billing", "Billing alerts"] },
];
const RATIO = 5 / 9; /* the field is 9:5, so line lengths and angles are known without measuring */

type Edge = { a: number; b: number; len: string; rot: string };
function layout(groups: ConstellationGroup[]) {
  const DOCS: Doc[] = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  groups.forEach((g, gi) => g.items.forEach(title => {
    const a = rnd() * Math.PI * 2, r = 0.35 + rnd() * 0.65;
    DOCS.push({ id: DOCS.length, g: gi, title, x: 6 + (g.at[0] + Math.cos(a) * r * 0.1) * 88, y: 10 + (g.at[1] + Math.sin(a) * r * 0.17) * 80 });
  }));
  /* constellation lines: a minimum spanning tree inside each group */
  const EDGES: Edge[] = [];
  groups.forEach((_, gi) => {
    const m = DOCS.filter(d => d.g === gi), inT = [m[0]], out = m.slice(1);
    if (!m.length) return;
    while (out.length) {
      let best: { a: Doc; b: Doc; d: number } | null = null;
      for (const a of inT) for (const b of out) { const d = Math.hypot(a.x - b.x, (a.y - b.y) * RATIO); if (!best || d < best.d) best = { a, b, d }; }
      if (!best) break;
      const { a, b, d } = best;
      EDGES.push({ a: a.id, b: b.id, len: `${d.toFixed(2)}%`, rot: `${(Math.atan2((b.y - a.y) * RATIO, b.x - a.x) * 180 / Math.PI).toFixed(1)}deg` });
      inT.push(b); out.splice(out.indexOf(b), 1);
    }
  });
  return { DOCS, EDGES };
}
const DEFAULT_LAYOUT = layout(DEFAULT_GROUPS);
const pct = (n: number) => `${n.toFixed(2)}%`;

function score(groups: ConstellationGroup[], d: Doc, t: string) {
  const title = d.title.toLowerCase();
  if (title.startsWith(t)) return 1;
  if (title.split(" ").some(w => w.startsWith(t))) return 0.9;
  if (title.includes(t)) return 0.8;
  if (groups[d.g]?.name.toLowerCase().includes(t)) return 0.7;
  return 0;
}

export interface ConstellationSearchProps {
  query?: string;
  placeholder?: string;
  /** Groups of documents: name, center in the field (0 to 1) and titles. */
  groups?: ConstellationGroup[];
}

export function ConstellationSearch({ query = "", placeholder = "Search an idea…", groups = DEFAULT_GROUPS }: ConstellationSearchProps) {
  const { DOCS, EDGES } = useMemo(() => (groups === DEFAULT_GROUPS ? DEFAULT_LAYOUT : layout(groups)), [groups]);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [q, setQ] = useState(query);
  const [active, setActive] = useState<number | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [live, setLive] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const finger = useRef(false);
  const scrub = useRef(false);
  const [pinned, setPinned] = useState(false);
  const first = useRef(true);

  useEffect(() => setQ(query), [query]);

  const t = q.trim().toLowerCase();
  const ranked = useMemo(() => {
    if (!t) return [] as number[];
    const s = new Map<number, number>();
    for (const d of DOCS) { const v = score(groups, d, t); if (v > 0) s.set(d.id, v); }
    return [...s.keys()].sort((a, b) => (s.get(b) ?? 0) - (s.get(a) ?? 0)).map(id => ({ id, s: s.get(id) ?? 0 })).map(r => r.id * 10 + Math.round(r.s * 10) - 7);
  }, [t, DOCS, groups]);
  /* ranked packs id and score tier; unpack once per render */
  const order = ranked.map(n => Math.floor(n / 10));
  const rank = new Map(order.map((id, i) => [id, i]));
  const tier = new Map(ranked.map(n => [Math.floor(n / 10), n % 10]));
  const pool = t ? order : DOCS.map(d => d.id);
  const act = active != null && pool.includes(active) ? active : null;
  const tipId = hovered ?? act ?? (t ? order[0] ?? null : null);

  /* result counts are announced after typing pauses */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const h = setTimeout(() => setLive(!t ? "" : order.length === 1 ? "1 result" : `${order.length} results`), 400);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  function open(id: number) {
    setActive(id);
    setOpened(id);
    setLive(`Opened ${DOCS[id].title}`);
  }

  /* touch: the whole sky is one surface, the nearest dot wins */
  function nearest(e: PointerEvent<HTMLDivElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    let best: number | null = null, min = 44;
    for (const id of pool) {
      const d = Math.hypot(b.left + (DOCS[id].x / 100) * b.width - e.clientX, b.top + (DOCS[id].y / 100) * b.height - e.clientY);
      if (d < min) { min = d; best = id; }
    }
    return best;
  }
  function skyDown(e: PointerEvent<HTMLDivElement>) {
    finger.current = e.pointerType !== "mouse";
    setPinned(finger.current);
    if (!finger.current) return;
    scrub.current = true;
    setHovered(nearest(e));
  }
  function skyUp(e: PointerEvent<HTMLDivElement>) {
    if (!scrub.current) return;
    scrub.current = false;
    const id = nearest(e);
    setHovered(null);
    if (id != null) open(id);
    else { setActive(null); setOpened(null); }
  }
  useEffect(() => {
    const out = (e: globalThis.PointerEvent) => {
      if (e.pointerType === "mouse" || rootRef.current?.contains(e.target as Node)) return;
      setActive(null); setOpened(null); setHovered(null);
    };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!pool.length) return;
      e.preventDefault();
      const i = act == null ? -1 : pool.indexOf(act), step = e.key === "ArrowDown" ? 1 : -1;
      setActive(pool[i < 0 ? (step > 0 ? 0 : pool.length - 1) : (i + step + pool.length) % pool.length]);
    } else if (e.key === "Enter") {
      const id = act ?? (t ? order[0] : undefined);
      if (id != null) { e.preventDefault(); open(id); }
    } else if (e.key === "Escape") {
      setQ(""); setActive(null); setOpened(null);
    }
  }

  const tip = tipId == null ? null : DOCS[tipId];

  return (
    <div className="maito-constellation-search" ref={rootRef}>
      <div className="maito-constellation-search-sky" role="listbox" id={`${uid}-list`} aria-label="Documents"
        onPointerDown={skyDown}
        onPointerMove={e => { if (scrub.current) setHovered(nearest(e)); }}
        onPointerUp={skyUp}
        onPointerCancel={() => { scrub.current = false; setHovered(null); }}
        onPointerLeave={e => { if (e.pointerType === "mouse") setHovered(null); }}
      >
        {EDGES.map(e => {
          const on = rank.has(e.a) && rank.has(e.b);
          const d = on ? Math.min(Math.max(rank.get(e.a) ?? 0, rank.get(e.b) ?? 0), 8) * 30 + 180 : 0;
          return (
            <span
              key={`${e.a}-${e.b}`}
              aria-hidden="true"
              className={`maito-constellation-search-line${on ? " maito-constellation-search-is-on" : ""}`}
              style={{ left: pct(DOCS[e.a].x), top: pct(DOCS[e.a].y), width: e.len, "--cs-rot": e.rot, "--cs-delay": `${d}ms` } as Vars}
            />
          );
        })}
        {DOCS.map(d => {
          const r = rank.get(d.id);
          const lit = r != null;
          const cls = ["maito-constellation-search-star"];
          if (lit) cls.push("maito-constellation-search-is-lit"); else if (t) cls.push("maito-constellation-search-is-dim");
          if (act === d.id || (pinned && hovered === d.id)) cls.push("maito-constellation-search-is-active");
          if (opened === d.id) cls.push("maito-constellation-search-is-open");
          return (
            <span
              key={d.id}
              id={`${uid}-o${d.id}`}
              role="option"
              aria-selected={act === d.id}
              aria-hidden={t && !lit ? true : undefined}
              aria-label={d.title}
              className={cls.join(" ")}
              style={{ left: pct(d.x), top: pct(d.y), "--cs-delay": `${lit ? Math.min(r, 8) * 30 : 0}ms`, "--cs-size": lit ? `${0.7 + (tier.get(d.id) ?? 0) * 0.1}` : "1" } as Vars}
              onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(d.id); }}
              onMouseDown={e => e.preventDefault()}
              onClick={() => { if (finger.current) return; open(d.id); inputRef.current?.focus(); }}
            >
              <span className="maito-constellation-search-ping" />
              <span className="maito-constellation-search-halo" />
              <span className="maito-constellation-search-core" />
            </span>
          );
        })}
        {tip && (
          <span
            key={tip.id}
            aria-hidden="true"
            className={`maito-constellation-search-tip${pinned
              ? ` maito-constellation-search-is-pinned${tip.y < 30 ? " maito-constellation-search-is-low" : ""}`
              : tip.y < 24 ? " maito-constellation-search-is-below" : ""}`}
            style={{ "--cs-x": pct(tip.x), "--cs-y": pct(tip.y) } as Vars}
          >
            <span className="maito-constellation-search-tip-label">{tip.title}</span>
          </span>
        )}
      </div>
      <label className="maito-constellation-search-field">
        <svg className="maito-constellation-search-glass" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5 14 14" />
        </svg>
        <input
          ref={inputRef}
          className="maito-constellation-search-input"
          type="text"
          role="combobox"
          aria-label="Search documents"
          aria-autocomplete="list"
          aria-expanded={order.length > 0}
          aria-controls={`${uid}-list`}
          aria-activedescendant={act != null ? `${uid}-o${act}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={q}
          onChange={e => { setQ(e.target.value); setActive(null); }}
          onKeyDown={onKey}
        />
      </label>
      {order.length > 0 && (
        <div className="maito-constellation-search-results">
          {order.slice(0, 3).map(id => (
            <button key={id} type="button" className="maito-constellation-search-result" aria-pressed={opened === id} onClick={() => { setPinned(true); open(id); }}>
              {DOCS[id].title}
            </button>
          ))}
        </div>
      )}
      <span className="maito-constellation-search-live" aria-live="polite">{live}</span>
    </div>
  );
}
