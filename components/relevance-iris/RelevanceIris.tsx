// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./RelevanceIris.css";
import "../../tokens.css";

export type IrisCommand = {
  id: string;
  /** One or two words. */
  name: string;
  /** Extra words the search also matches. */
  keys?: string;
  /** How often it is used; orders the iris while the query is empty. */
  weight?: number;
};

export interface RelevanceIrisProps {
  commands?: IrisCommand[];
  /** Text typed into the search field. */
  query?: string;
  /** How many results closest to the pupil show their name. */
  labels?: number;
  /** How far the best result must lead the second to fall into the pupil. */
  clarity?: number;
  /** Increase this number to clear the query and replay the entry. */
  replay?: number;
  /** Called with the id of the command that runs. */
  onRun?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

export const COMMANDS: IrisCommand[] = [
  { id: "new", name: "New file", keys: "create add", weight: 9 },
  { id: "open", name: "Open file", keys: "browse", weight: 8 },
  { id: "save", name: "Save", keys: "write store", weight: 10 },
  { id: "find", name: "Find", keys: "search look", weight: 7 },
  { id: "replace", name: "Replace", keys: "substitute", weight: 3 },
  { id: "line", name: "Go to line", keys: "jump", weight: 4 },
  { id: "settings", name: "Settings", keys: "preferences options config", weight: 6 },
  { id: "theme", name: "Theme", keys: "dark light mode color", weight: 5 },
  { id: "terminal", name: "Terminal", keys: "console shell", weight: 6 },
  { id: "split", name: "Split view", keys: "columns side", weight: 3 },
  { id: "close", name: "Close tab", keys: "quit", weight: 7 },
  { id: "rename", name: "Rename", keys: "edit title", weight: 4 },
  { id: "share", name: "Share", keys: "invite link send", weight: 4 },
  { id: "export", name: "Export", keys: "download pdf", weight: 3 },
  { id: "print", name: "Print", keys: "paper", weight: 2 },
  { id: "undo", name: "Undo", keys: "back revert", weight: 8 },
  { id: "redo", name: "Redo", keys: "again", weight: 5 },
  { id: "zoom", name: "Zoom in", keys: "bigger magnify", weight: 2 },
  { id: "signout", name: "Sign out", keys: "logout leave", weight: 1 },
  { id: "help", name: "Help", keys: "docs support", weight: 2 },
];

const TAU = Math.PI * 2;
const HOLE = 0.3;
const DOT = 16;
const SIZE = [16, 12, 8];
const CAPS = [3, 7, 1e9];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const home = (i: number) => i * 2.39996 - Math.PI / 2;

function fuzzy(q: string, text: string) {
  const t = text.toLowerCase();
  let qi = 0, s = 0, prev = -2, run = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] !== q[qi]) continue;
    let v = 1;
    if (i === 0) v += 3;
    else if (t[i - 1] === " ") v += 2;
    if (prev === i - 1) { run++; v += run * 2; } else run = 0;
    s += v; prev = i; qi++;
  }
  return qi < q.length ? 0 : s / (1 + 0.05 * (t.length - q.length));
}

type Ranked = { order: string[]; rel: Record<string, number>; winner: string | null };

function rank(query: string, commands: IrisCommand[], clarity: number): Ranked {
  const q = query.trim().toLowerCase();
  const rel: Record<string, number> = {};
  if (!q) {
    const max = Math.max(1, ...commands.map((c) => c.weight ?? 1));
    commands.forEach((c) => (rel[c.id] = (c.weight ?? 1) / max));
    return { order: commands.map((c) => c.id).sort((a, b) => rel[b] - rel[a]), rel, winner: null };
  }
  const scored = commands
    .map((c) => ({ id: c.id, s: Math.max(fuzzy(q, c.name), 0.7 * fuzzy(q, c.keys ?? "")) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  scored.forEach((x) => (rel[x.id] = x.s / scored[0].s));
  const clear = scored.length === 1 || (scored.length > 1 && q.length > 1 && scored[0].s >= scored[1].s * clarity);
  return { order: scored.map((x) => x.id), rel, winner: clear ? scored[0].id : null };
}

/* One spring per value: position + velocity, so a new target continues from where it is. */
type Item = {
  r: number; a: number; s: number; o: number;
  vr: number; va: number; vs: number;
  tr: number; ta: number; ts: number; to: number;
  k: number; z: number; at: "orbit" | "hole" | "out";
};

export function RelevanceIris({
  commands = COMMANDS,
  query = "",
  labels = 3,
  clarity = 1.6,
  replay = 0,
  onRun,
  ariaLabel = "Command search",
  className,
}: RelevanceIrisProps) {
  const uid = useId().replace(/:/g, "");
  const [q, setQ] = useState(query);
  const [active, setActive] = useState(0);
  const [ran, setRan] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [say, setSay] = useState("");
  /* a finger aims first: the dot it is on, named in the pupil */
  const [aim, setAim] = useState<string | null>(null);
  const press = useRef<{ x: number; y: number; was: string | null; hit: string | null } | null>(null);
  const finger = useRef(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const pupilRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const liRefs = useRef<Record<string, HTMLLIElement | null>>({});

  const ranked = useMemo(() => rank(q, commands, clarity), [q, commands, clarity]);
  const byId = useMemo(() => Object.fromEntries(commands.map((c, i) => [c.id, { c, i }])), [commands]);
  const orbit = ranked.order.filter((id) => id !== ranked.winner);
  const named = new Set(orbit.slice(0, Math.max(0, labels)));
  const aimId = aim && orbit.includes(aim) ? aim : null;
  const activeId = aimId ?? ranked.order[Math.min(active, ranked.order.length - 1)] ?? null;
  const winCmd = ranked.winner ? byId[ranked.winner]?.c : null;
  const ranCmd = ran ? byId[ran]?.c : null;

  const eng = useRef({
    D: 0, items: {} as Record<string, Item>,
    hole: 1, holeV: 0, holeT: 1,
    last: 0, raf: 0, reduce: false, ranked, ranId: null as string | null,
  });
  const e = eng.current;
  e.ranked = ranked; e.ranId = ran;

  const layout = () => {
    const { D } = e;
    if (!D) return;
    const R = D / 2, H = R * HOLE;
    const { order, rel, winner } = e.ranked;
    const ringR = [H * 1.22 + D * 0.075, 0, R - D * 0.065];
    ringR[1] = (ringR[0] + ringR[2]) / 2;
    const inOrbit = order.filter((id) => id !== winner && id !== e.ranId);
    let idx = 0, n = 0;
    for (let k = 0; k < 3; k++) {
      const group = inOrbit.slice(idx, idx + CAPS[k]);
      idx += group.length;
      if (!group.length) continue;
      const step = TAU / group.length;
      const sorted = group.map((id) => ({ id, h: home(byId[id].i) })).sort((a, b) => wrap(a.h) - wrap(b.h));
      let sx = 0, sy = 0;
      sorted.forEach((g, j) => { sx += Math.cos((g.h - j * step) * group.length); sy += Math.sin((g.h - j * step) * group.length); });
      const off = Math.atan2(sy, sx) / group.length;
      sorted.forEach((g, j) => {
        const it = e.items[g.id], rv = rel[g.id] ?? 0;
        if (it.at === "hole") it.a += 1.2;
        it.at = "orbit";
        it.tr = ringR[k] + (1 - rv) * D * 0.035;
        it.ta = it.a + wrap(off + j * step - it.a);
        it.ts = SIZE[k] * (0.82 + 0.18 * rv) * (D / 340);
        it.to = 0.3 + 0.7 * rv;
        /* the stagger: each rank answers a little later than the one before */
        it.k = Math.max(90, 230 - n++ * 7); it.z = 0.62;
      });
    }
    for (const id of Object.keys(e.items)) {
      const it = e.items[id];
      if (id === winner || id === e.ranId) {
        if (it.at !== "hole") { it.ta = it.a + 2.4; it.ts = it.s * 0.3; }
        it.at = "hole"; it.tr = 0; it.to = 0; it.k = 150; it.z = 1;
      } else if (!(id in rel)) {
        if (it.at !== "out") { it.ta = it.a + 0.5; it.tr = R * 0.97; }
        it.at = "out"; it.to = 0; it.k = 120; it.z = 1;
      }
    }
  };

  const paint = () => {
    const { D } = e;
    if (!D) return;
    const R = D / 2;
    for (const id of Object.keys(e.items)) {
      const it = e.items[id], li = liRefs.current[id];
      if (!li) continue;
      const c = Math.cos(it.a), s = Math.sin(it.a), k = Math.max(0, it.s) / DOT;
      li.style.transform = `translate3d(${R + c * it.r}px,${R + s * it.r}px,0)`;
      const tile = li.firstElementChild as HTMLElement, label = li.lastElementChild as HTMLElement;
      tile.style.transform = `scale(${k})`;
      tile.style.opacity = String(Math.min(1, Math.max(0, it.o)));
      /* names point away from the pupil, and back inward near the rim */
      const dir = it.r > R * 0.62 ? -1 : 1, off = k * (DOT / 2) + 7;
      label.style.transform = `translate(${c * dir * off}px,${s * dir * off}px) translate(${-50 + 50 * c * dir}%,${-50 + 50 * s * dir}%)`;
    }
    if (pupilRef.current) pupilRef.current.style.transform = `scale(${e.hole})`;
  };

  const snap = () => {
    for (const it of Object.values(e.items)) { it.r = it.tr; it.a = it.ta; it.s = it.ts; it.o = it.to; it.vr = it.va = it.vs = 0; }
    e.hole = e.holeT; e.holeV = 0;
  };

  const frame = (now: number) => {
    const dt = Math.min(32, now - (e.last || now - 16)) / 1000;
    e.last = now;
    let busy = false;
    for (const it of Object.values(e.items)) {
      const c = 2 * Math.sqrt(it.k) * it.z;
      it.vr += (it.k * (it.tr - it.r) - c * it.vr) * dt; it.r += it.vr * dt;
      it.va += (it.k * (it.ta - it.a) - c * it.va) * dt; it.a += it.va * dt;
      it.vs += (it.k * (it.ts - it.s) - c * it.vs) * dt; it.s += it.vs * dt;
      it.o += (it.to - it.o) * (1 - Math.exp(-dt / (it.at === "out" ? 0.07 : 0.12)));
      if (Math.abs(it.tr - it.r) > 0.2 || Math.abs(it.vr) > 2 || Math.abs(it.ta - it.a) > 0.002 || Math.abs(it.va) > 0.02
        || Math.abs(it.ts - it.s) > 0.05 || Math.abs(it.vs) > 0.5 || Math.abs(it.to - it.o) > 0.01) busy = true;
    }
    e.holeV += (260 * (e.holeT - e.hole) - 17 * e.holeV) * dt; e.hole += e.holeV * dt;
    if (Math.abs(e.holeT - e.hole) > 0.001 || Math.abs(e.holeV) > 0.01) busy = true;
    if (!busy) snap();
    paint();
    e.raf = busy ? requestAnimationFrame(frame) : 0;
  };

  const kick = () => {
    if (e.reduce) { snap(); paint(); return; }
    if (!e.raf) { e.last = 0; e.raf = requestAnimationFrame(frame); }
  };

  const syncTargets = () => {
    e.holeT = e.ranId ? 1.25 : e.ranked.winner ? 1.22 : 1;
    layout();
  };

  /* entry: every dot arrives from the rim, a little behind its angle */
  const enter = () => {
    for (const it of Object.values(e.items)) {
      it.r = e.D * 0.5; it.a = it.ta - 0.8; it.s = 0; it.o = 0; it.vr = it.va = it.vs = 0;
    }
  };

  /* keep one engine item per command */
  useMemo(() => {
    const next: Record<string, Item> = {};
    commands.forEach((c, i) => {
      next[c.id] = e.items[c.id] ?? { r: 0, a: home(i), s: 0, o: 0, vr: 0, va: 0, vs: 0, tr: 0, ta: home(i), ts: 0, to: 0, k: 170, z: 1, at: "out" };
    });
    e.items = next;
  }, [commands, e]);

  /* mount: measure, lay out, arrive */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    e.reduce = mq.matches;
    let first = true;
    const measure = () => {
      const D = Math.round(stage.clientWidth);
      if (!D || D === e.D) return;
      e.D = D;
      syncTargets();
      if (first) { first = false; if (!e.reduce) enter(); } else snap();
      kick();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    measure();
    const onMq = () => { e.reduce = mq.matches; kick(); };
    mq.addEventListener("change", onMq);
    return () => { ro.disconnect(); mq.removeEventListener("change", onMq); cancelAnimationFrame(e.raf); e.raf = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { setQ(query); }, [query]);

  const firstReplay = useRef(replay);
  useEffect(() => {
    if (replay === firstReplay.current) return;
    firstReplay.current = replay;
    setQ("");
    setActive(0);
    if (!e.reduce && e.D) { e.ranked = rank("", commands, clarity); syncTargets(); enter(); kick(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replay]);

  /* every result change re-targets the orbits */
  useEffect(() => {
    if (!e.D) return;
    syncTargets();
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranked, ran]);

  useEffect(() => { setActive(0); setAim(null); }, [q]);

  /* announce, after typing settles */
  useEffect(() => {
    if (ran) return;
    const id = window.setTimeout(() => {
      if (!q.trim()) { setSay(""); return; }
      const n = ranked.order.length;
      const best = n ? byId[ranked.order[0]].c.name : "";
      setSay(n ? `${n} result${n === 1 ? "" : "s"}, best: ${best}` : "No results");
    }, 450);
    return () => window.clearTimeout(id);
  }, [q, ranked, ran, byId]);

  const runTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(runTimer.current), []);

  const run = (id: string) => {
    if (e.ranId) return;
    e.ranId = id;
    e.holeV -= 1.4;
    setAim(null);
    setRan(id);
    setSay(`Opened ${byId[id].c.name}`);
    onRun?.(id);
    window.clearTimeout(runTimer.current);
    runTimer.current = window.setTimeout(() => { e.ranId = null; setRan(null); setQ(""); }, 1300);
  };

  const onChange = (v: string) => {
    if (e.ranId) return;
    /* the pupil flinches: it tightens on a keystroke and opens on a delete, then springs to rest */
    e.holeV += v.length >= q.length ? -1.6 : 1.6;
    setQ(v);
    kick();
  };

  const onKey = (ev: KeyboardEvent<HTMLInputElement>) => {
    const n = ranked.order.length;
    if (ev.key === "ArrowDown") { ev.preventDefault(); setActive((a) => Math.min(Math.max(0, n - 1), a + 1)); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (ev.key === "Enter") { ev.preventDefault(); if (activeId) run(activeId); }
    else if (ev.key === "Escape" && q) { ev.preventDefault(); onChange(""); }
  };

  /* focusing the field with a finger would raise the keyboard over the iris */
  const pick = (id: string) => { run(id); if (!finger.current) inputRef.current?.focus(); };

  /* the dots are tiny: the finger takes the closest one */
  const nearest = (x: number, y: number) => {
    const box = stageRef.current!.getBoundingClientRect();
    let hit: string | null = null, best = 44;
    for (const id of orbit) {
      const it = e.items[id];
      const d = Math.hypot(x - box.left - box.width / 2 - Math.cos(it.a) * it.r, y - box.top - box.height / 2 - Math.sin(it.a) * it.r);
      if (d < best) { best = d; hit = id; }
    }
    return hit;
  };

  const onDown = (ev: PointerEvent<HTMLDivElement>) => {
    finger.current = ev.pointerType !== "mouse";
    if (!finger.current || e.ranId || pupilRef.current?.contains(ev.target as Node)) return;
    const hit = nearest(ev.clientX, ev.clientY);
    press.current = { x: ev.clientX, y: ev.clientY, was: aimId, hit };
    setAim(hit);
  };
  const onMove = (ev: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || Math.hypot(ev.clientX - p.x, ev.clientY - p.y) < 8) return;
    p.hit = null;
    const hit = nearest(ev.clientX, ev.clientY);
    if (hit) setAim(hit);
  };
  const onUp = () => {
    const p = press.current;
    press.current = null;
    if (!p) return;
    if (p.hit && p.hit === p.was) run(p.hit);
  };
  /* the page took the swipe to scroll */
  const onCancel = () => {
    if (press.current) setAim(press.current.was);
    press.current = null;
  };

  const n = ranked.order.length;
  const listId = `${uid}-list`;
  const optId = (id: string) => `${uid}-o-${id}`;
  const rest = commands.map((c) => c.id).filter((id) => !(id in ranked.rel));
  const domOrder = [...ranked.order, ...rest];
  const shown = aimId ? byId[aimId].c : winCmd;
  const lit = Boolean(ranCmd || shown);
  useEffect(() => { if (aimId) setSay(`${byId[aimId].c.name}, tap again to run`); }, [aimId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`maito-relevance-iris${className ? ` ${className}` : ""}`} role="search" aria-label={ariaLabel}>
      <input
        ref={inputRef}
        className="maito-relevance-iris-input"
        type="text"
        role="combobox"
        aria-label="Search commands"
        aria-expanded={n > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={focused && activeId ? optId(activeId) : undefined}
        placeholder="Search"
        autoComplete="off"
        spellCheck={false}
        value={q}
        onChange={(ev) => onChange(ev.target.value)}
        onKeyDown={onKey}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />

      <div
        ref={stageRef}
        className="maito-relevance-iris-stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
      >
        <div
          ref={pupilRef}
          className={`maito-relevance-iris-pupil${lit ? " maito-relevance-iris-is-lit" : ""}`}
          aria-hidden="true"
          onMouseDown={(ev) => ev.preventDefault()}
          onClick={() => { if (shown) pick(shown.id); }}
        >
          <span className="maito-relevance-iris-aura" />
          <span className="maito-relevance-iris-face" />
          {ranCmd ? (
            <span key={`ran-${ran}`} className="maito-relevance-iris-done maito-relevance-iris-in">
              <svg viewBox="0 0 16 16" className="maito-relevance-iris-check"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
            </span>
          ) : shown ? (
            <span key={`win-${shown.id}`} className="maito-relevance-iris-win maito-relevance-iris-in">{shown.name}</span>
          ) : null}
        </div>
        <ul id={listId} className="maito-relevance-iris-list" role="listbox" aria-label="Commands">
          {domOrder.map((id) => {
            const { c } = byId[id];
            const on = id in ranked.rel;
            const gone = !on || id === ranked.winner || id === ran;
            const isActive = (focused || id === aimId) && id === activeId && !gone && !ran;
            return (
              <li
                key={id}
                ref={(el) => { liRefs.current[id] = el; }}
                id={on ? optId(id) : undefined}
                role={on ? "option" : "presentation"}
                aria-selected={on ? id === activeId : undefined}
                aria-hidden={on ? undefined : true}
                className={`maito-relevance-iris-item${named.has(id) && !gone ? " maito-relevance-iris-is-named" : ""}${isActive ? " maito-relevance-iris-is-active" : ""}${gone ? " maito-relevance-iris-is-out" : ""}`}
              >
                <span
                  className="maito-relevance-iris-tile"
                  style={{ opacity: 0 }}
                  onMouseDown={(ev) => ev.preventDefault()}
                  onClick={() => { if (!finger.current) pick(id); }}
                >
                  <span className="maito-relevance-iris-dot" />
                </span>
                <span className="maito-relevance-iris-label">{c.name}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="maito-relevance-iris-sr" aria-live="polite">{say}</div>
    </div>
  );
}
