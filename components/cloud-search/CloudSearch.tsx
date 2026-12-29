// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./CloudSearch.css";
import "../../tokens.css";

export type CloudSearchProps = {
  /** Text typed into the cloud when the piece mounts or this prop changes. */
  query?: string;
  /** Faded word shown while the cloud is empty. */
  placeholder?: string;
  /** Places the field completes. */
  places?: string[];
  /** Called with the place that was completed. */
  onSelect?: (place: string) => void;
  className?: string;
};

export const DEFAULT_PLACES = [
  "Lisbon", "Lima", "Lyon", "London", "Ljubljana", "La Paz", "Lagos", "Bali", "Barcelona", "Berlin", "Bogotá", "Buenos Aires",
  "Cancún", "Cape Town", "Copenhagen", "Cusco", "Dubai", "Dublin", "Florence", "Havana", "Honolulu", "Istanbul", "Kyoto", "Madrid",
  "Malta", "Marrakesh", "Mexico City", "Miami", "Montréal", "Naples", "Nice", "Oaxaca", "Oslo", "Paris", "Porto", "Prague",
  "Reykjavík", "Rio de Janeiro", "Rome", "San Juan", "Santorini", "Seoul", "Sydney", "Tokyo", "Tulum", "Valencia", "Vancouver",
  "Venice", "Vienna", "Zanzibar",
];

const P = "maito-cloud-search-";
const MAX = 16;
const POOL = MAX + 5; /* 3 base shapes + two end puffs + one puff per letter */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const r2 = (n: number) => Math.round(n * 100) / 100;

type Measure = { W: number; tw: number; centers: number[] };

export function CloudSearch({
  query = "Li",
  placeholder = "Search",
  places = DEFAULT_PLACES,
  onSelect,
  className = "",
}: CloudSearchProps) {
  const hintId = useId();
  const root = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(query.slice(0, MAX));
  const [caught, setCaught] = useState(false);
  const [fresh, setFresh] = useState(MAX); /* first letter of the last batch, for the stagger */
  const [grown, setGrown] = useState(MAX); /* letters from here on were typed, so they inflate */
  const [live, setLive] = useState(false);
  const [said, setSaid] = useState("");
  const [m, setM] = useState<Measure | null>(null);

  useEffect(() => {
    setValue(query.slice(0, MAX));
    setCaught(false);
    setFresh(MAX);
    setGrown(MAX);
  }, [query]);

  const chars = [...value];
  const match = value ? places.find((p) => fold(p).startsWith(fold(value))) : undefined;
  const rest = match && !caught ? match.slice(value.length) : "";

  /* the cloud is measured from the rendered letters */
  useEffect(() => {
    const el = root.current, box = lettersRef.current;
    if (!el || !box) return;
    const measure = () => {
      const centers = [...box.querySelectorAll<HTMLElement>("." + P + "ch")].map((s) => r2(s.offsetLeft + s.offsetWidth / 2));
      const next = { W: el.clientWidth, tw: box.offsetWidth, centers };
      setM((prev) => (prev && prev.W === next.W && prev.tw === next.tw && prev.centers.join() === centers.join() ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(box);
    return () => ro.disconnect();
  }, [value, rest, placeholder]);

  useEffect(() => {
    if (!m || live) return;
    const t = requestAnimationFrame(() => setLive(true));
    return () => cancelAnimationFrame(t);
  }, [m, live]);

  /* geometry: a pill with one puff per letter */
  const W = m?.W ?? 560;
  const f = W >= 520 ? 44 : 28;
  const ch = Math.round(f * 1.5), pad = Math.round(f * 0.55);
  const n = chars.length;
  const tw = m?.tw ?? f * 0.6 * Math.max(n + rest.length, placeholder.length);
  const centers = m && m.centers.length === n ? m.centers : chars.map((_, i) => f * 0.6 * (i + 0.5));
  const cw = Math.max(f * 3.4, tw + pad * 2 + f * 0.4);
  const baseH = Math.round(ch * 0.74), by = ch - baseH, top = ch * 0.4;
  const bumps = [
    { x: pad * 0.55, r: baseH * 0.5 },
    ...(n ? centers : [0.2, 0.5, 0.8].map((k) => tw * k)).map((c, i) => ({ x: c + pad, r: f * (0.42 + 0.16 * (((i + 1) * 37) % 11) / 11) })),
    { x: cw - pad * 0.6, r: baseH * 0.5 },
  ];
  const at = (x: number, y: number, sx: number, sy = sx) => `translate(${r2(x)}px, ${r2(y)}px) scale(${r2(sx)}, ${r2(sy)})`;
  const end = bumps[bumps.length - 1];
  const shapes = Array.from({ length: POOL }, (_, i) => {
    if (i === 0) return at(0, by, baseH / 100);
    if (i === 1) return at(cw - baseH, by, baseH / 100);
    if (i === 2) return at(baseH / 2, by, (cw - baseH) / 100, baseH / 100);
    const b = bumps[i - 3];
    return b ? at(b.x - b.r, top - b.r, b.r / 50) : at(end.x, top, 0);
  });
  const pr = f * 0.4;
  const peek = caught ? at(cw - f * 0.75 - pr, ch * 0.16 - pr, pr / 50) : at(cw - f * 0.9, ch * 0.5, 0);
  const wait = (i: number) => Math.max(0, i - fresh) * 30 + "ms";

  const accept = () => {
    if (!match || caught) return;
    setFresh(n);
    setGrown((g) => Math.min(g, n));
    setValue(match);
    setCaught(true);
    setSaid(`${match} selected`);
    onSelect?.(match);
  };
  const onKey = (ev: KeyboardEvent<HTMLInputElement>) => {
    const atEnd = ev.currentTarget.selectionStart === value.length;
    if (ev.key === "Enter" || ((ev.key === "Tab" || (ev.key === "ArrowRight" && atEnd)) && rest)) {
      if (!match || caught) return;
      ev.preventDefault();
      accept();
    } else if (ev.key === "Escape" && value) {
      setValue("");
      setCaught(false);
      setSaid("Cleared");
    }
  };

  return (
    <div
      ref={root}
      className={`maito-cloud-search ${className}`}
      data-live={live}
      data-caught={caught}
      style={{ "--cs-f": f + "px", "--cs-h": ch + "px" } as CSSProperties}
    >
      <div className={P + "q"} style={{ width: r2(cw), transform: `translate(${r2(Math.max(0, (W - cw) / 2))}px, 0)` }}>
        <div className={P + "body"}>
          <span className={P + "peek"} style={{ transform: peek }} aria-hidden="true" />
          <div className={P + "puffs"} aria-hidden="true">
            {shapes.map((t, i) => (
              <i key={i} className={P + (i === 2 ? "mid" : "puff")} style={{ transform: t, transitionDelay: wait(i - 4) }} />
            ))}
          </div>
          <div ref={lettersRef} className={P + "letters"} style={{ left: pad }} aria-hidden="true">
            {n ? (
              chars.map((c, i) => (
                <span key={i + c} className={P + "ch" + (i >= grown ? " " + P + "in" : "")} style={{ animationDelay: wait(i) }}>
                  {c}
                </span>
              ))
            ) : (
              <span className={P + "ph"}>{placeholder}</span>
            )}
            {rest && <span className={P + "ghost"}>{rest}</span>}
          </div>
          <input
            className={P + "input"}
            style={{ left: pad, width: r2(cw - pad * 2) }}
            type="text"
            value={value}
            onChange={(ev) => {
              const next = ev.target.value;
              let same = 0;
              while (same < next.length && next[same] === value[same]) same++;
              setFresh(MAX);
              setGrown((g) => Math.min(g, same));
              setCaught(false);
              setValue(next);
            }}
            onKeyDown={onKey}
            onClick={(ev) => {
              /* tapping the faded rest of the name completes it */
              const ghost = lettersRef.current?.querySelector<HTMLElement>("." + P + "ghost");
              if (!ghost) return;
              const box = ev.currentTarget.getBoundingClientRect();
              if (ev.clientX - box.left >= Math.min(ghost.offsetLeft, box.width - 44)) accept();
            }}
            enterKeyHint="go"
            aria-label="Search places"
            aria-autocomplete="inline"
            aria-describedby={hintId}
            autoComplete="off"
            spellCheck={false}
            maxLength={MAX}
          />
          <span className={P + "halo"} style={{ top: by - 4, height: baseH + 8 }} aria-hidden="true" />
        </div>
      </div>
      <p id={hintId} className={P + "sr"}>
        {rest ? `Enter or tap the faded text completes ${match}` : ""}
      </p>
      <p className={P + "sr"} aria-live="polite">
        {said}
      </p>
    </div>
  );
}
