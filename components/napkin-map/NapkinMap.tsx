// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import "./NapkinMap.css";
import "../../tokens.css";

const s = {
  root: "maito-napkin-map",
  out: "maito-napkin-map-out",
  sr: "maito-napkin-map-sr",
  pin: "maito-napkin-map-pin",
  dot: "maito-napkin-map-dot",
  name: "maito-napkin-map-name",
  group: "maito-napkin-map-group",
  bubble: "maito-napkin-map-bubble",
  arriving: "maito-napkin-map-arriving",
  leaving: "maito-napkin-map-leaving",
};

/** A place on the map. x and y go from 0 to 1 across the surface */
export type NapkinPlace = {
  id: string;
  name: string;
  x: number;
  y: number;
};

export type NapkinMapProps = {
  places?: NapkinPlace[];
  /** Controlled zoom, from 1 to maxZoom */
  zoom?: number;
  defaultZoom?: number;
  maxZoom?: number;
  onZoomChange?: (zoom: number) => void;
  onSelect?: (place: NapkinPlace | null) => void;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

export const DEFAULT_PLACES: NapkinPlace[] = [
  { id: "cafe", name: "Corner Café", x: 0.33, y: 0.27 },
  { id: "books", name: "Book Nook", x: 0.41, y: 0.24 },
  { id: "bakery", name: "Elm Bakery", x: 0.37, y: 0.34 },
  { id: "hotel", name: "Plaza Hotel", x: 0.44, y: 0.32 },
  { id: "library", name: "Hill Library", x: 0.3, y: 0.36 },
  { id: "market", name: "Night Market", x: 0.63, y: 0.58 },
  { id: "pizza", name: "Dock Pizza", x: 0.71, y: 0.54 },
  { id: "gym", name: "Sun Gym", x: 0.68, y: 0.66 },
  { id: "florist", name: "Fern Florist", x: 0.76, y: 0.62 },
  { id: "bar", name: "Blue Door Bar", x: 0.19, y: 0.75 },
  { id: "mill", name: "Old Mill", x: 0.27, y: 0.8 },
  { id: "park", name: "Park Gate", x: 0.24, y: 0.69 },
  { id: "garden", name: "Rooftop Garden", x: 0.85, y: 0.16 },
  { id: "station", name: "Train Station", x: 0.09, y: 0.52 },
];

const GROUP_PX = 56;
const BURST_MS = 460;
const f = (n: number) => n.toFixed(1);
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Group = { key: string; ids: string[]; x: number; y: number };

export function NapkinMap({
  places = DEFAULT_PLACES,
  zoom: zoomProp,
  defaultZoom = 1,
  maxZoom = 3,
  onZoomChange,
  onSelect,
  label = "Map of saved places",
  className,
  style,
}: NapkinMapProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [zoomInner, setZoomInner] = useState(defaultZoom);
  const [center, setCenter] = useState({ x: 0.5, y: 0.5 });
  const [selected, setSelected] = useState<string | null>(null);
  const [news, setNews] = useState("");
  const [leaving, setLeaving] = useState<string[][]>([]);
  const prevGroups = useRef<Group[]>([]);
  const settled = useRef<Set<string> | null>(null);
  const timers = useRef<number[]>([]);

  const z = clamp(zoomProp ?? zoomInner, 1, maxZoom);
  const { w, h } = size;
  const c = { x: clamp(center.x, 0.5 / z, 1 - 0.5 / z), y: clamp(center.y, 0.5 / z, 1 - 0.5 / z) };

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const screen = useMemo(() => {
    const out = new Map<string, { x: number; y: number; on: boolean }>();
    for (const p of places) {
      const x = ((p.x - c.x) * z + 0.5) * w, y = ((p.y - c.y) * z + 0.5) * h;
      out.set(p.id, { x, y, on: x > -8 && x < w + 8 && y > -8 && y < h + 8 });
    }
    return out;
  }, [places, c.x, c.y, z, w, h]);

  /** Middle of a set of places, where they are on screen right now */
  const middle = (ids: string[]) => {
    const qs = ids.map(id => screen.get(id)).filter(q => !!q);
    const n = Math.max(1, qs.length);
    return { x: qs.reduce((a, q) => a + q.x, 0) / n, y: qs.reduce((a, q) => a + q.y, 0) / n };
  };

  const groups = useMemo(() => {
    const raw: { ids: string[]; sx: number; sy: number }[] = [];
    for (const p of places) {
      const q = screen.get(p.id)!;
      if (!q.on) continue;
      const near = raw.find(g => Math.hypot(g.sx / g.ids.length - q.x, g.sy / g.ids.length - q.y) < GROUP_PX);
      if (near) { near.ids.push(p.id); near.sx += q.x; near.sy += q.y; }
      else raw.push({ ids: [p.id], sx: q.x, sy: q.y });
    }
    return raw.filter(g => g.ids.length > 1).map<Group>(g => ({ key: g.ids.join("+"), ids: g.ids, x: g.sx / g.ids.length, y: g.sy / g.ids.length }));
  }, [places, screen]);

  const home = useMemo(() => {
    const out = new Map<string, Group>();
    for (const g of groups) for (const id of g.ids) out.set(id, g);
    return out;
  }, [groups]);

  // A group that stops existing keeps its bubble for one burst
  useEffect(() => {
    if (!w) return;
    const keys = new Set(groups.map(g => g.key));
    if (!settled.current) settled.current = keys;
    const gone = prevGroups.current.filter(g => !keys.has(g.key));
    prevGroups.current = groups;
    if (!gone.length) return;
    for (const g of gone) settled.current.delete(g.key);
    const goneIds = gone.map(g => g.ids);
    setLeaving(l => [...l.filter(ids => !keys.has(ids.join("+"))), ...goneIds]);
    timers.current.push(window.setTimeout(() => setLeaving(l => l.filter(ids => !goneIds.includes(ids))), BURST_MS));
  });
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

  const select = (p: NapkinPlace | null) => {
    setSelected(p?.id ?? null);
    onSelect?.(p);
    if (p) setNews(p.name);
  };

  const setZoom = (next: number, focus?: { x: number; y: number }) => {
    const nz = clamp(next, 1, maxZoom);
    if (focus) setCenter(focus);
    else if (nz === 1) setCenter({ x: 0.5, y: 0.5 });
    if (nz === z) return;
    if (zoomProp === undefined) setZoomInner(nz);
    onZoomChange?.(nz);
  };

  const prevZoom = useRef(z);
  useEffect(() => {
    if (prevZoom.current === z) return;
    prevZoom.current = z;
    const visible = places.filter(p => screen.get(p.id)!.on).length;
    setNews(`Zoom ${z}×. ${visible} places, ${groups.length} ${groups.length === 1 ? "group" : "groups"}`);
    setSelected(null);
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "+" || e.key === "=") { e.preventDefault(); setZoom(z + 1); }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); setZoom(z - 1); }
    else if (e.key === "Escape" && selected) { e.preventDefault(); select(null); }
  };

  // Empty space: first close the selection, then step back out
  const onClick = (e: MouseEvent) => {
    if ((e.target as Element).closest("button")) return;
    if (selected) select(null);
    else setZoom(z - 1);
  };

  const bubble = (ids: string[], at: { x: number; y: number }, state: "arriving" | "leaving" | undefined) => {
    const gone = state === "leaving";
    return (
      <button
        key={(gone ? "gone-" : "") + ids.join("+")}
        type="button"
        className={cx(s.group, state && s[state])}
        tabIndex={gone ? -1 : 0}
        aria-hidden={gone || undefined}
        aria-label={`${ids.length} places, split`}
        style={{ transform: `translate(${f(at.x - 24)}px, ${f(at.y - 24)}px)` }}
        onClick={() => {
          const ps = places.filter(p => ids.includes(p.id));
          setZoom(z + 1, { x: ps.reduce((a, p) => a + p.x, 0) / ps.length, y: ps.reduce((a, p) => a + p.y, 0) / ps.length });
        }}
      >
        <span className={s.bubble}>{ids.length}</span>
      </button>
    );
  };

  return (
    <div
      ref={rootRef}
      className={cx(s.root, z > 1 && s.out, className)}
      style={style}
      role="region"
      aria-roledescription="map"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      {w > 0 && (
        <>
          {places.map((p, i) => {
            const q = screen.get(p.id)!;
            const g = home.get(p.id);
            const at = g ?? q;
            const hidden = !q.on || !!g;
            const on = selected === p.id;
            return (
              <button
                key={p.id}
                type="button"
                className={s.pin}
                data-state={g ? "grouped" : !q.on ? "off" : on ? "selected" : undefined}
                data-side={q.y > h - 64 ? "above" : undefined}
                data-edge={q.x < 64 ? "start" : q.x > w - 64 ? "end" : undefined}
                tabIndex={hidden ? -1 : 0}
                aria-hidden={hidden || undefined}
                aria-label={p.name}
                aria-pressed={on}
                style={{ transform: `translate(${f(at.x - 22)}px, ${f(at.y - 22)}px)`, "--n": i % 5 } as CSSProperties}
                onClick={() => select(on ? null : p)}
              >
                <span className={s.dot} />
                {on && <span className={s.name}>{p.name}</span>}
              </button>
            );
          })}

          {groups.map(g => bubble(g.ids, g, settled.current && !settled.current.has(g.key) ? "arriving" : undefined))}
          {leaving.map(ids => bubble(ids, middle(ids), "leaving"))}
        </>
      )}

      <ul className={s.sr} role="list" aria-label={`${places.length} places`}>
        {places.map(p => (
          <li key={p.id} aria-current={selected === p.id || undefined}>{p.name}</li>
        ))}
      </ul>
      <span className={s.sr} role="status" aria-live="polite">{news}</span>
    </div>
  );
}

export default NapkinMap;
