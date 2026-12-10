// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./TileAvatar.css";
import "../../tokens.css";

const P = "maito-tile-avatar-";

/* 45° tile shapes in a 48 box; `ink` is how much of the box they cover */
const SHAPES: Record<string, { d: string; ink: number }> = {
  tri: { d: "M0 0H48L0 48Z", ink: 0.5 },
  band: { d: "M0 36L36 0H48V12L12 48H0Z M0 0H18L0 18Z", ink: 0.5 },
  arc: { d: "M48 48H0A48 48 0 0 1 48 0Z", ink: 0.79 },
  chevron: { d: "M0 0H12L24 12L36 0H48L24 24Z M0 24H12L24 36L36 24H48L24 48Z", ink: 0.5 },
  bars: { d: "M6 0H18V48H6Z M30 0H42V48H30Z", ink: 0.5 },
  arrow: { d: "M0 24L24 0L48 24H30V48H18V24Z", ink: 0.44 },
  valley: { d: "M0 0H48V48L24 24L0 48Z", ink: 0.75 },
  full: { d: "M0 0H48V48H0Z", ink: 1 },
  empty: { d: "", ink: 0 },
};
const SIDE = ["tri", "tri", "tri", "band", "band", "arc", "chevron", "bars", "empty"];
const CENTER: [string, number][] = [["arrow", 0], ["valley", 0], ["valley", 2], ["chevron", 0], ["chevron", 2], ["bars", 0], ["bars", 1], ["full", 0], ["empty", 0]];

type Tile = { shape: string; rot: number; flip: boolean };
type Vars = CSSProperties & Record<`--${string}`, string>;

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = (seed: number) => () => (((seed = (Math.imul(seed ^ (seed >>> 15), seed | 1) + 0x6d2b79f5) | 0) >>> 0) / 4294967296);

/* one name gives one symmetric grid: the right column mirrors the left */
function pattern(name: string, rows: number): Tile[] {
  const rand = rng(hash(name));
  for (let tries = 0; ; tries++) {
    const grid: Tile[] = [];
    for (let r = 0; r < rows; r++) {
      const side = { shape: SIDE[(rand() * SIDE.length) | 0], rot: (rand() * 4) | 0, flip: false };
      const [cs, cr] = CENTER[(rand() * CENTER.length) | 0];
      grid.push(side, { shape: cs, rot: cr, flip: false }, { ...side, flip: true });
    }
    const ink = grid.reduce((a, t) => a + SHAPES[t.shape].ink, 0) / grid.length;
    if ((ink > 0.44 && ink < 0.66) || tries > 30) return grid;
  }
}
const sig = (t: Tile) => `${t.shape}-${t.rot}-${t.flip ? 1 : 0}`;

/* simulated names, one mosaic each */
export const DEFAULT_PEOPLE = ["Ana Lopez", "Bruno Diaz", "Carla Mendez", "Diego Rios", "Elena Soto", "Fabian Cruz", "Gina Navarro", "Hugo Pena"];

type Layer = { t: Tile; id: number; state: "pre" | "in" | "out" };

/* a cell swaps its tile with a quarter turn: the old one winds back and spins out, the new one springs in.
   Both are transitions, so a new swap mid-turn continues from the current angle. */
function Cell({ t, delay }: { t: Tile; delay: number }) {
  const s = sig(t);
  const [layers, setLayers] = useState<Layer[]>([{ t, id: 0, state: "in" }]);
  const [shown, setShown] = useState(s);
  const ref = useRef<HTMLDivElement>(null);
  if (shown !== s) {
    setShown(s);
    setLayers(ls => {
      const id = Math.max(...ls.map(l => l.id)) + 1;
      return [...ls.filter(l => l.state !== "pre").map(l => ({ ...l, state: "out" as const })), { t, id, state: "pre" }];
    });
  }
  useEffect(() => {
    if (layers.some(l => l.state === "pre")) {
      ref.current?.getBoundingClientRect(); // commit the start pose before the turn
      setLayers(ls => ls.map(l => (l.state === "pre" ? { ...l, state: "in" } : l)));
      return;
    }
    if (!layers.some(l => l.state === "out")) return;
    const timer = setTimeout(() => setLayers(ls => ls.filter(l => l.state !== "out")), delay + 520);
    return () => clearTimeout(timer);
  }, [layers, delay]);

  const style: Vars = { "--ta-delay": `${delay}ms`, "--ta-dir": t.flip ? "-1" : "1" };
  return (
    <div ref={ref} className={`${P}tile`}>
      {layers.map(l => (
        <svg key={l.id} viewBox="0 0 48 48" aria-hidden="true" className={`${P}layer ${P}${l.state}`} style={style}>
          <path d={SHAPES[l.t.shape].d} transform={`translate(24 24) scale(${l.t.flip ? -1 : 1} 1) rotate(${l.t.rot * 90}) translate(-24 -24)`} />
        </svg>
      ))}
    </div>
  );
}

export type TileAvatarProps = {
  /** Square of 3 rows or a tall column of 5. */
  shape?: "square" | "column";
  /** Index of the shown name, starting at 0. */
  selected?: number;
  /** Ink color of the tiles. Leave it unset to follow the site text color. */
  color?: string;
  /** Names to cycle through; each name draws its own tile pattern. */
  people?: string[];
};

export function TileAvatar({ shape = "square", selected = 0, color, people = DEFAULT_PEOPLE }: TileAvatarProps) {
  const PEOPLE = people;
  const n = Math.max(1, PEOPLE.length);
  const wrap = (i: number) => ((i % n) + n) % n;
  const [index, setIndex] = useState(wrap(selected));
  const [lit, setLit] = useState(false);
  const [live, setLive] = useState("");
  const first = useRef(true);
  const rows = shape === "column" ? 5 : 3;

  useEffect(() => { setIndex(wrap(selected)); }, [selected]);

  /* the aurora rim shows only while the tiles turn */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setLit(true);
    const timer = setTimeout(() => setLit(false), 560);
    return () => clearTimeout(timer);
  }, [index]);

  const go = (d: number) => {
    const k = wrap(index + d);
    setIndex(k);
    setLive(PEOPLE[k]);
  };

  const onKey = (e: KeyboardEvent) => {
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    go(d);
  };

  const grid = pattern(PEOPLE[index], rows);

  return (
    <div className={`${P}root`} style={{ "--ta-tint": color } as Vars}>
      <button type="button" className={`${P}button${lit ? ` ${P}lit` : ""}`} aria-label="Next avatar" onClick={() => go(1)} onKeyDown={onKey}>
        <span className={`${P}tiles`}>
          {grid.map((t, i) => <Cell key={i} t={t} delay={(Math.floor(i / 3) + (i % 3)) * 40} />)}
        </span>
      </button>
      <span className={`${P}sr`} aria-live="polite">{live}</span>
    </div>
  );
}
