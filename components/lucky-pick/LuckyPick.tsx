// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./LuckyPick.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s: Record<string, string> = {
  root: "maito-lucky-pick-root",
  board: "maito-lucky-pick-board",
  lit: "maito-lucky-pick-lit",
  tok: "maito-lucky-pick-tok",
  win: "maito-lucky-pick-win",
  ring: "maito-lucky-pick-ring",
  on: "maito-lucky-pick-on",
  snap: "maito-lucky-pick-snap",
  sr: "maito-lucky-pick-sr",
};

export type LuckyMode = "one" | "many";

export interface LuckyPickProps {
  /** Pick one token, or three. */
  mode?: LuckyMode;
  /** Number of tokens on the board (3 to 24). */
  tokens?: number;
  /** Counter: each increase runs one random pick. */
  pick?: number;
  /** Called with the names that were picked. */
  onPick?: (names: string[]) => void;
  /** Names on the tokens; the first `tokens` are shown. */
  names?: string[];
  className?: string;
}

export const DEFAULT_NAMES = ["Ada", "Ben", "Cleo", "Dan", "Eve", "Finn", "Gus", "Hana", "Ivy", "Jack", "Kai", "Liv", "Max", "Nora", "Otto", "Pia", "Quinn", "Rex", "Sam", "Tess", "Uma", "Vic", "Wes", "Xena"];
const MIN = 3, MANY = 3;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* secure randomness, without modulo bias */
function randInt(n: number) {
  const lim = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= lim);
  return buf[0] % n;
}
function sample(list: number[], k: number) {
  const a = list.slice(), out: number[] = [];
  while (out.length < k) out.push(a.splice(randInt(a.length), 1)[0]);
  return out;
}

type Ev = { t: number; type: "cursor"; i: number; hop: number } | { t: number; type: "win"; i: number; last: boolean };

/* the result is decided first; the animation only reveals it */
function plan(candidates: number[], winners: number[]): Ev[] {
  const ev: Ev[] = [];
  let t = 0, left = candidates.slice();
  winners.forEach((w, si) => {
    const n = si === 0 ? 14 : 5, slow = si === 0 ? 400 : 200, path: number[] = [];
    path[n - 1] = w;
    for (let k = n - 2; k >= 0; k--) {
      const c = left.filter(x => x !== path[k + 1]);
      path[k] = c.length ? c[randInt(c.length)] : path[k + 1];
    }
    let prevGap = 0;
    path.forEach((i, k) => {
      ev.push({ t, type: "cursor", i, hop: prevGap });
      prevGap = 60 + (slow - 60) * (k / (n - 1)) ** 2;
      t += prevGap;
    });
    t += 260;
    ev.push({ t, type: "win", i: w, last: si === winners.length - 1 });
    t += 350;
    left = left.filter(x => x !== w);
  });
  return ev;
}

export function LuckyPick({ mode = "one", tokens = 12, pick = 0, onPick, names: NAMES = DEFAULT_NAMES, className }: LuckyPickProps) {
  const MAX = NAMES.length;
  const n = clamp(Math.round(tokens), Math.min(MIN, MAX), MAX);
  const [winners, setWinners] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [cursor, setCursor] = useState<number | null>(null);
  const [hop, setHop] = useState(0);
  const [announce, setAnnounce] = useState("");

  const ringRef = useRef<HTMLSpanElement>(null);
  const toks = useRef<(HTMLSpanElement | null)[]>([]);
  const run = useRef<{ ev: Ev[]; idx: number; raf: number; acc: number[] } | null>(null);
  const live = useRef({ n, mode, onPick });
  live.current = { n, mode, onPick };

  const stop = () => { if (run.current) { cancelAnimationFrame(run.current.raf); run.current = null; } };

  /* changing the board or the mode clears the last result */
  const key = `${n}|${mode}`;
  const [prevKey, setPrevKey] = useState(key);
  if (prevKey !== key) {
    setPrevKey(key);
    setWinners([]); setBusy(false); setCursor(null); setAnnounce("");
  }
  useEffect(() => stop, [key]);

  const reveal = (chosen: number[]) => {
    const names = chosen.map(i => NAMES[i]);
    setBusy(false); setCursor(null);
    setAnnounce(`Picked: ${names.join(", ")}`);
    live.current.onPick?.(names);
  };
  const apply = (e: Ev, acc: number[]) => {
    if (e.type === "cursor") { setCursor(e.i); setHop(e.hop); return; }
    acc.push(e.i);
    setWinners(acc.slice());
    if (e.last) reveal(acc);
  };

  /* a pick during a draw starts over: the ring goes on from where it is */
  const doPick = () => {
    const { n: count, mode: m } = live.current;
    stop();
    const all = Array.from({ length: count }, (_, i) => i);
    const chosen = sample(all, m === "many" ? MANY : 1);
    setWinners([]); setAnnounce("");
    if (reduced()) { setWinners(chosen); reveal(chosen); return; }
    setBusy(true);
    const ev = plan(all, chosen), t0 = performance.now();
    const r = { ev, idx: 0, raf: 0, acc: [] as number[] };
    run.current = r;
    const tick = (now: number) => {
      while (run.current === r && r.idx < ev.length && ev[r.idx].t <= now - t0) apply(ev[r.idx++], r.acc);
      if (run.current === r) {
        if (r.idx < ev.length) r.raf = requestAnimationFrame(tick); else run.current = null;
      }
    };
    r.raf = requestAnimationFrame(tick);
  };

  /* Escape reveals the result at once */
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const r = run.current;
    if (e.key !== "Escape" || !r) return;
    const rest = r.ev.slice(r.idx).filter(x => x.type === "win");
    stop();
    rest.forEach(x => apply(x, r.acc));
  };

  /* the action control: each increase runs one pick */
  const lastPick = useRef(pick);
  useEffect(() => {
    if (pick !== lastPick.current) { lastPick.current = pick; doPick(); }
  }, [pick]);

  /* ring follows the cursor */
  useLayoutEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    if (cursor === null) { ring.classList.remove(s.on); return; }
    const el = toks.current[cursor];
    if (!el) return;
    const snap = !ring.classList.contains(s.on);
    ring.classList.toggle(s.snap, snap);
    ring.style.setProperty("--lp-hop", Math.max(40, Math.min(220, hop * 0.7)) + "ms");
    ring.style.transform = `translate(${el.offsetLeft}px, ${el.offsetTop}px)`;
    if (snap) { void ring.offsetWidth; ring.classList.add(s.on); }
  }, [cursor, hop]);

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className={[s.board, winners.length > 0 && s.lit].filter(Boolean).join(" ")}
        aria-label="Pick at random"
        aria-busy={busy}
        onClick={doPick}
        onKeyDown={onKey}
      >
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            ref={el => { toks.current[i] = el; }}
            className={[s.tok, winners.includes(i) && s.win].filter(Boolean).join(" ")}
            aria-hidden="true"
          >
            {NAMES[i][0]}
          </span>
        ))}
        <span ref={ringRef} className={s.ring} aria-hidden="true" />
      </button>
      <span className={s.sr} aria-live="polite">{announce}</span>
    </div>
  );
}
