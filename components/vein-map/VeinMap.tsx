// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import "./VeinMap.css";
import "../../tokens.css";

type Vars = CSSProperties & Record<`--${string}`, string>;
type Pt = { x: number; y: number };
type Status = "done" | "avail" | "wait";

export type VeinTask = { id: string; name: string; p: string | null };
export const DEFAULT_TASKS: VeinTask[] = [
  { id: "a", name: "Provision cluster", p: null },
  { id: "b", name: "Configure DNS", p: "a" },
  { id: "c", name: "Issue certificates", p: "b" },
  { id: "k", name: "Set up monitoring", p: "a" },
  { id: "d", name: "Migrate database", p: null },
  { id: "e", name: "Backfill records", p: "d" },
  { id: "f", name: "Verify checksums", p: "e" },
  { id: "g", name: "Rotate secrets", p: "d" },
  { id: "h", name: "Legal review", p: null },
  { id: "i", name: "Sign contract", p: "h" },
  { id: "j", name: "Notify vendors", p: "i" },
  { id: "l", name: "Update pricing", p: "h" },
];
const DEFAULT_HISTORY = ["a", "b", "k", "d", "e", "g", "h", "l", "c", "f", "i", "j"];
function build(tasks: VeinTask[]) {
  const T: Record<string, VeinTask> = Object.fromEntries(tasks.map(t => [t.id, t]));
  const kids = (id: string | null) => tasks.filter(t => t.p === id).map(t => t.id);
  const ORDER: string[] = [];
  (function dfs(p: string | null) { kids(p).forEach(k => { ORDER.push(k); dfs(k); }); })(null);
  const HISTORY = tasks === DEFAULT_TASKS ? DEFAULT_HISTORY : ORDER;
  const DEPTH = (id: string): number => (T[id].p ? 1 + DEPTH(T[id].p as string) : 1);
  return { T, kids, ORDER, HISTORY, DEPTH };
}
type Model = ReturnType<typeof build>;
const DEFAULT_MODEL = build(DEFAULT_TASKS);
const LABEL: Record<Status, string> = { done: "done", avail: "ready", wait: "waiting" };

function hash(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; }
const bez = (b: Pt[], t: number) => { const m = 1 - t, k = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]; return { x: k.reduce((s, q, i) => s + q * b[i].x, 0), y: k.reduce((s, q, i) => s + q * b[i].y, 0) }; };
const dstr = (b: Pt[]) => `M${b[0].x.toFixed(1)} ${b[0].y.toFixed(1)}C${b.slice(1).map(p => p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" ")}`;

function geometry(mode: "branch" | "radial", narrow: boolean, { T, kids, ORDER }: Model) {
  const W = narrow ? 360 : 680, H = mode === "branch" ? (narrow ? 300 : 280) : narrow ? 330 : 300;
  const nLeaves = ORDER.filter(id => !kids(id).length).length;
  const pos: Record<string, { v: number; depth: number }> = {};
  let leaf = 0;
  const place = (id: string, depth: number) => {
    const ks = kids(id);
    let v: number;
    if (!ks.length) v = leaf++;
    else { ks.forEach(k => place(k, depth + 1)); v = ks.reduce((s, k) => s + pos[k].v, 0) / ks.length; }
    pos[id] = { v, depth };
  };
  kids(null).forEach(k => place(k, 1));
  const maxD = Math.max(...ORDER.map(id => pos[id].depth));
  const pt: Record<string, Pt> = {};
  if (mode === "branch") {
    const pl = 22, pr = 22, pv = 22;
    pt.heart = { x: pl, y: H / 2 };
    for (const id of ORDER) pt[id] = { x: pl + (pos[id].depth / maxD) * (W - pl - pr), y: pv + ((pos[id].v + 0.5) / nLeaves) * (H - 2 * pv) };
  } else {
    const cx = W / 2, cy = H / 2, ry = H / 2 - 22, rx = W / 2 - 28;
    pt.heart = { x: cx, y: cy };
    for (const id of ORDER) {
      const a = -Math.PI * 0.72 + ((pos[id].v + 0.5) / nLeaves) * Math.PI * 2;
      const r = (pos[id].depth / maxD) * 0.92 + 0.08 * hash(id);
      pt[id] = { x: cx + Math.cos(a) * r * rx, y: cy + Math.sin(a) * r * ry };
    }
  }
  const curve = (P: Pt, C: Pt, id: string): Pt[] => {
    const dx = C.x - P.x, dy = C.y - P.y, L = Math.hypot(dx, dy) || 1, w = (hash(id) - 0.5) * L * 0.35, nx = -dy / L, ny = dx / L;
    if (mode === "branch") return [P, { x: P.x + dx * 0.55, y: P.y + w * 0.4 }, { x: C.x - dx * 0.5, y: C.y + w * 0.15 }, C];
    const ctr = { x: W / 2, y: H / 2 };
    const u = (a: Pt, b: Pt) => { const l = Math.hypot(a.x - b.x, a.y - b.y) || 1; return { x: (a.x - b.x) / l, y: (a.y - b.y) / l }; };
    const dP = P.x === ctr.x && P.y === ctr.y ? u(C, P) : u(P, ctr), dC = u(C, ctr);
    return [P, { x: P.x + dP.x * L * 0.45 + nx * w * 0.4, y: P.y + dP.y * L * 0.45 + ny * w * 0.4 }, { x: C.x - dC.x * L * 0.4, y: C.y - dC.y * L * 0.4 }, C];
  };
  const segs = ORDER.map(id => {
    const from = T[id].p ? pt[T[id].p as string] : pt.heart, to = pt[id];
    const b = curve(from, to, id);
    /* radius of the reveal circle that grows from the parent end of the vein */
    let r = 0;
    for (let i = 1; i <= 12; i++) { const q = bez(b, i / 12); r = Math.max(r, Math.hypot(q.x - from.x, q.y - from.y)); }
    return { id, d: dstr(b), from, to, r: r + 6 };
  });
  return { W, H, pt, segs };
}

export interface VeinMapProps {
  layout?: "branch" | "radial";
  done?: number;
  /** Tasks of the tree; p is the parent id, null for a top-level task. */
  tasks?: VeinTask[];
}

export function VeinMap({ layout = "branch", done = 7, tasks = DEFAULT_TASKS }: VeinMapProps) {
  const model = useMemo(() => (tasks === DEFAULT_TASKS ? DEFAULT_MODEL : build(tasks)), [tasks]);
  const { T, kids, ORDER, HISTORY, DEPTH } = model;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clamp = (n: number) => Math.max(0, Math.min(ORDER.length, Math.round(n)));
  const [doneSet, setDoneSet] = useState<string[]>(() => HISTORY.slice(0, clamp(done)));
  const [narrow, setNarrow] = useState(false);
  const [ignite, setIgnite] = useState<Record<string, number>>({});
  const [late, setLate] = useState<string[]>([]);
  const [live, setLive] = useState("");
  const [shown, setShown] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, SVGGElement | null>>({});

  useEffect(() => { setDoneSet(HISTORY.slice(0, clamp(done))); setLate([]); }, [done, model]);
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 520));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* the name of the last touched task goes away with a tap outside */
  useEffect(() => {
    if (!shown) return;
    const out = (e: PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setShown(null); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [shown]);

  const geo = useMemo(() => geometry(layout, narrow, model), [layout, narrow, model]);
  const status = (id: string): Status => {
    if (doneSet.includes(id)) return "done";
    const p = T[id].p;
    return p && !doneSet.includes(p) ? "wait" : "avail";
  };

  function act(id: string) {
    setShown(id);
    const st = status(id);
    if (st === "avail") {
      const next = [...doneSet, id];
      setDoneSet(next);
      setLate(kids(id));
      setIgnite(g => ({ ...g, [id]: (g[id] ?? 0) + 1 }));
      setLive(`${T[id].name} done, ${next.length} of ${ORDER.length}`);
    } else if (st === "done" && !kids(id).some(k => doneSet.includes(k))) {
      setDoneSet(s => s.filter(x => x !== id));
      setLate([]);
      setLive(`${T[id].name} reopened`);
    }
  }

  /* one tap area: the nearest task within a fingertip wins */
  const onTap = (e: MouseEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect(), k = geo.W / box.width;
    const x = (e.clientX - box.left) * k, y = (e.clientY - box.top) * k;
    let best = (e.target as Element).closest("[data-id]")?.getAttribute("data-id") ?? null;
    if (e.detail) {
      let min = 30 * k;
      best = null;
      for (const id of ORDER) {
        const d = Math.hypot(geo.pt[id].x - x, geo.pt[id].y - y);
        if (d < min) { min = d; best = id; }
      }
    }
    if (best) act(best); else setShown(null);
  };

  const onKey = (e: KeyboardEvent<SVGGElement>, id: string) => {
    const sib = kids(T[id].p), i = sib.indexOf(id);
    let to: string | null | undefined = null;
    if (e.key === "ArrowDown") to = sib[i + 1];
    else if (e.key === "ArrowUp") to = sib[i - 1];
    else if (e.key === "ArrowRight") to = kids(id)[0];
    else if (e.key === "ArrowLeft") to = T[id].p;
    else if (e.key === "Home") to = ORDER[0];
    else if (e.key === "End") to = ORDER[ORDER.length - 1];
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(id); return; }
    else return;
    e.preventDefault();
    if (to) nodeRefs.current[to]?.focus();
  };

  const cls = (n: string) => `maito-vein-map-${n}`;
  const stops = (
    <>
      <stop offset="0" className={cls("s-haze")} />
      <stop offset=".5" className={cls("s-orchid")} />
      <stop offset="1" className={cls("s-indigo")} />
    </>
  );
  return (
    <div ref={rootRef} className={cls("root")}>
      <div className={cls("name")} aria-hidden="true">{shown && T[shown] ? `${T[shown].name} · ${LABEL[status(shown)]}` : ""}</div>
      <svg onClick={onTap} className={cls("svg")} viewBox={`0 0 ${geo.W} ${geo.H}`} role="tree" aria-label="Task dependencies">
        <defs>
          <radialGradient id={`${uid}-aurora`} cx=".32" cy=".28" r=".9">
            <stop offset="0" className={cls("s-white")} />
            <stop offset=".3" className={cls("s-haze")} />
            <stop offset=".65" className={cls("s-orchid")} />
            <stop offset="1" className={cls("s-indigo")} />
          </radialGradient>
          {geo.segs.map(s => (
            <linearGradient key={s.id} id={`${uid}-g-${s.id}`} gradientUnits="userSpaceOnUse" x1={s.from.x.toFixed(1)} y1={s.from.y.toFixed(1)} x2={s.to.x.toFixed(1)} y2={s.to.y.toFixed(1)}>{stops}</linearGradient>
          ))}
          {geo.segs.map(s => (
            <clipPath key={s.id} id={`${uid}-c-${s.id}`}>
              <circle className={[cls("clip"), doneSet.includes(s.id) && cls("on")].filter(Boolean).join(" ")} cx={s.from.x.toFixed(1)} cy={s.from.y.toFixed(1)} r={s.r.toFixed(1)}
                style={{ transformOrigin: `${s.from.x.toFixed(1)}px ${s.from.y.toFixed(1)}px` }} />
            </clipPath>
          ))}
        </defs>
        <g aria-hidden="true">
          {geo.segs.map(s => (
            <g key={s.id}>
              <path className={cls("base")} d={s.d} />
              <path className={cls("lit")} d={s.d} stroke={`url(#${uid}-g-${s.id})`} clipPath={`url(#${uid}-c-${s.id})`} />
            </g>
          ))}
          <circle className={cls("heart")} cx={geo.pt.heart.x} cy={geo.pt.heart.y} r="6" fill={`url(#${uid}-aurora)`} />
        </g>
        {ORDER.map(id => {
          const st = status(id), sib = kids(T[id].p), n = ignite[id] ?? 0, p = geo.pt[id], lag = late.indexOf(id);
          return (
            <g key={id} ref={el => { nodeRefs.current[id] = el; }} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
              data-id={id} className={[cls("node"), cls(st), shown === id && cls("shown")].filter(Boolean).join(" ")} style={{ "--vm-lag": lag < 0 ? "0ms" : `${480 + lag * 40}ms` } as Vars}
              role="treeitem" tabIndex={0} aria-level={DEPTH(id)} aria-setsize={sib.length} aria-posinset={sib.indexOf(id) + 1}
              aria-label={`${T[id].name}, ${LABEL[st]}`} onFocus={() => setShown(id)} onKeyDown={e => onKey(e, id)}>
              <circle className={cls("hit")} r="16" />
              <circle className={cls("focus")} r="12" />
              {n > 0 && <circle key={n} className={cls("burst")} r="7" />}
              <g className={cls("lift")}>
                <g className={[cls("pop"), n > 0 && cls(n % 2 ? "pop-a" : "pop-b")].filter(Boolean).join(" ")}>
                  <circle className={cls("ring")} r="7" />
                  <circle className={cls("ready")} r="7" />
                  <circle className={cls("core")} r="7.5" fill={`url(#${uid}-aurora)`} />
                </g>
              </g>
            </g>
          );
        })}
      </svg>
      <div className={cls("sr")} aria-live="polite">{live}</div>
    </div>
  );
}
