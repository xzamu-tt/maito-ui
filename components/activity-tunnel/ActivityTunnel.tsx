// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./ActivityTunnel.css";
import "../../tokens.css";

export type ActivityTunnelRhythm = "day" | "night" | "always";

export interface ActivityTunnelProps {
  /** Days shown as rings, from 7 to 30. Today is the ring next to the hole. */
  days?: number;
  /** Shape of the simulated day when no data is passed. */
  rhythm?: ActivityTunnelRhythm;
  /** Word after each value in the spoken text. */
  unit?: string;
  /** Your own counts: data[0] is today, data[1] yesterday, each with 24 hourly values. */
  data?: number[][];
  ariaLabel?: string;
  className?: string;
}

type Cell = { d: number; h: number };
type Now = { day: number; hour: number; min: number };

const Q = 1 + Math.PI / 24;
const LQ = Math.log(Q);
const STEP = Math.PI / 12;
const HALF = 0.095;
const EDGE = 0.455;
const OUT = 0.52;
const TINT: [keyof Palette, number][] = [["haze", 0.4], ["haze", 1], ["orchid", 0.55], ["orchid", 1], ["accent", 1], ["indigo", 1]];
type Palette = { bg: string; haze: string; orchid: string; accent: string; indigo: string; ink: string };
const PALETTE: Palette = { bg: "#ffffff", haze: "#cecece", orchid: "#111111", accent: "#111111", indigo: "#111111", ink: "#111111" };
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const START: Now = { day: 20795, hour: 15, min: 20 };

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const bounce = (t: number) => 1 + 2.56 * Math.pow(t - 1, 3) + 1.56 * Math.pow(t - 1, 2);
/** Tile pop: dips to .82 first, then springs past 1.6 and rests there. */
const pop = (p: number) => (p < 0.2 ? 1 - 0.18 * Math.sin((p / 0.2) * Math.PI * 0.5) : 0.82 + 0.78 * bounce((p - 0.2) / 0.8));
const band = (x: number, max: number) => (x < 0 ? -0.4 * (1 - Math.exp(x / 0.4)) : x > max ? max + 0.4 * (1 - Math.exp((max - x) / 0.4)) : x);

function rand(n: number) {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const bump = (h: number, at: number, w: number) => {
  const x = Math.min(Math.abs(h - at), 24 - Math.abs(h - at)) / w;
  return Math.exp(-x * x);
};
function simulate(rhythm: ActivityTunnelRhythm, day: number, h: number) {
  const wd = (day + 4) % 7;
  const weekend = wd === 0 || wd === 6;
  const mood = 0.6 + 0.7 * rand(day * 7 + 3);
  let base: number;
  if (rhythm === "night") base = (bump(h, 23, 2.6) + 0.35 * bump(h, 14, 2)) * (weekend ? 1.2 : 1);
  else if (rhythm === "always") base = 0.5 + 0.18 * Math.sin((h / 24) * Math.PI * 2 + day);
  else base = (0.05 + bump(h, 10.5, 1.8) + 0.85 * bump(h, 15.5, 2)) * (h < 7 || h > 21 ? 0.15 : 1) * (weekend ? 0.45 : 1);
  const r = rand(day * 24 + h + (rhythm === "night" ? 9001 : rhythm === "always" ? 4242 : 0));
  if (base < 0.15 && r < 0.3) return 0;
  return Math.round(base * mood * (0.55 + 0.9 * r) * 12);
}

function civil(n: number) {
  const z = n + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  return { d: doy - Math.floor((153 * mp + 2) / 5) + 1, m: mp < 10 ? mp + 2 : mp - 10 };
}
const dateText = (n: number) => {
  const c = civil(n);
  return `${WD[(n + 4) % 7]} ${c.d} ${MON[c.m]}`;
};
const hourText = (h: number) => `${h < 10 ? "0" : ""}${h}:00`;

const innerRadius = (n: number) => clamp(EDGE / Math.pow(Q, n - 1), 0.16, 0.2);

export function ActivityTunnel({
  days = 14,
  rhythm = "day",
  unit = "events",
  data,
  ariaLabel = "Activity by hour",
  className,
}: ActivityTunnelProps) {
  const uid = useId().replace(/:/g, "");
  const n = Math.round(clamp(days, 7, 30));
  const r0 = innerRadius(n);
  const fit = Math.floor(Math.log(EDGE / r0) / LQ + 1e-6);
  const zMax = Math.max(0, n - 1 - fit);

  const [now, setNow] = useState<Now>(START);
  const [active, setActive] = useState<Cell>({ d: 0, h: START.hour });
  const [hover, setHover] = useState<Cell | null>(null);
  const [kbd, setKbd] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [anchor, setAnchor] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [touching, setTouching] = useState(false);

  const vals = useMemo(() => {
    const out: number[][] = [];
    for (let d = 0; d < n; d++) {
      const row: number[] = [];
      for (let h = 0; h < 24; h++) {
        if (d === 0 && h > now.hour) row.push(-1);
        else row.push(Math.max(0, data ? data[d]?.[h] ?? 0 : simulate(rhythm, now.day - d, h)));
      }
      out.push(row);
    }
    return out;
  }, [n, data, rhythm, now.day, now.hour]);
  const peak = useMemo(() => Math.max(1, ...vals.map(r => Math.max(...r))), [vals]);
  const levels = useMemo(() => vals.map(r => r.map(v => (v <= 0 ? 0 : Math.min(5, Math.ceil(Math.sqrt(v / peak) * 5))))), [vals, peak]);
  const totals = useMemo(() => vals.map(r => r.reduce((a, v) => a + Math.max(0, v), 0)), [vals]);

  const cellId = (c: Cell) => `${uid}-${c.d}-${c.h}`;
  const dayName = (d: number) => (d === 0 ? "Today" : d === 1 ? "Yesterday" : dateText(now.day - d).slice(4));
  const rows = useMemo(
    () =>
      vals.map((r, d) => (
        <div role="row" key={d}>
          {r.map((v, h) => (
            <span role="gridcell" key={h} id={`${uid}-${d}-${h}`}>
              {`${dateText(now.day - d)}, ${hourText(h)}, ${v < 0 ? "no data yet" : `${v} ${unit}`}`}
            </span>
          ))}
        </div>
      )),
    [vals, now.day, unit, uid],
  );

  const target = hover ?? (kbd || pinned ? active : null);
  const safeAnchor = Math.min(anchor, zMax);
  const shown = target && target.d < n ? target : null;
  const front = sel !== null && sel < n ? sel : safeAnchor;
  const holeValue = shown ? Math.max(0, vals[shown.d][shown.h]) : totals[front] ?? 0;
  const [firstValue] = useState(holeValue);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; scrub: boolean; multi: boolean } | null>(null);
  const railDrag = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numRef = useRef<HTMLElement>(null);
  const st = useRef({
    S: 0, dpr: 1, z: 0, zT: 0, v: 0, raw: 0, num: firstValue, numT: firstValue, popK: 1, prev: null as (Cell & { k: number; t0: number }) | null, col: PALETTE, zMax: 0, fit: 0, r0: 0.2, n: 14, t0: -1, last: 0, raf: 0, reduced: false,
    levels: [] as number[][], now: START, target: null as Cell | null, sel: null as number | null, kbd: false,
    popKey: "", popT0: -1e9, snap: 0 as ReturnType<typeof setTimeout> | 0, pts: new Map<number, { x: number; y: number }>(), pinch: 0,
  });
  const kickRef = useRef<() => void>(() => {});

  const s = st.current;
  s.n = n; s.r0 = r0; s.fit = fit; s.zMax = zMax; s.levels = levels; s.numT = holeValue; s.now = now; s.target = target; s.kbd = kbd; s.sel = sel;

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      setNow({ day: Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5), hour: d.getHours(), min: d.getMinutes() });
      t = setTimeout(tick, (60 - d.getMinutes()) * 6e4 - d.getSeconds() * 1e3 + 500);
    };
    tick();
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const cv = canvasRef.current, stage = stageRef.current, grid = gridRef.current;
    if (!cv || !stage || !grid) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const S = st.current;
    S.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The --at-* vars hold color-mix() expressions; a probe resolves them and the canvas normalizes the result, keeping the fallback if it cannot parse it.
    const probe = document.createElement("span");
    probe.style.display = "none";
    stage.appendChild(probe);
    const read = (k: keyof Palette) => {
      probe.style.color = `var(--at-${k}, ${PALETTE[k]})`;
      ctx.fillStyle = PALETTE[k];
      ctx.fillStyle = getComputedStyle(probe).color;
      return String(ctx.fillStyle);
    };
    S.col = { bg: read("bg"), haze: read("haze"), orchid: read("orchid"), accent: read("accent"), indigo: read("indigo"), ink: read("ink") };
    probe.remove();

    const ringOf = (d: number, t: number) => {
      const u = d - S.z;
      const delay = Math.max(0, d - Math.floor(S.zT)) * 45;
      const e = S.reduced ? 1 : easeOut(clamp((t - delay) / 900));
      const r = S.r0 * S.S * Math.pow(Q, u) * (0.45 + 0.55 * e);
      const fade = clamp(1 + u) * clamp((OUT * S.S - r) / ((OUT - EDGE) * S.S));
      return { u, r, rot: (u * STEP) / 2 - (1 - e) * 1.3, fade, delay };
    };

    const frame = (time: number) => {
      S.raf = 0;
      if (!S.S || S.t0 < 0) return;
      let more = false;
      const dt = Math.min(32, time - (S.last || time)) / 1000;
      S.last = time;
      if (S.reduced) { S.z = S.zT; S.v = 0; S.num = S.numT; }
      else {
        S.v += ((S.zT - S.z) * 170 - S.v * 21) * dt;
        S.z += S.v * dt;
        if (Math.abs(S.zT - S.z) < 1e-3 && Math.abs(S.v) < 1e-2) { S.z = S.zT; S.v = 0; }
        else more = true;
        S.num += (S.numT - S.num) * (1 - Math.exp(-dt / 0.09));
        if (Math.abs(S.numT - S.num) < 0.5) S.num = S.numT;
        else more = true;
      }
      const numNode = numRef.current?.firstChild;
      if (numNode) { const txt = String(Math.round(S.num)); if (numNode.nodeValue !== txt) numNode.nodeValue = txt; }
      const t = S.reduced ? 1e9 : time - S.t0;
      const size = S.S, c = size / 2;
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const em = S.target;
      const rings: { d: number; u: number; r: number; rot: number; fade: number; delay: number }[] = [];
      for (let d = 0; d < S.n; d++) {
        const g = ringOf(d, t);
        if (g.u < -1 || g.fade <= 0) continue;
        if (t < g.delay + 900 + 23 * 14 + 260) more = true;
        rings.push({ d, ...g });
      }
      const at = (r: number, a: number) => [c + r * Math.sin(a), c - r * Math.cos(a)];

      const picked = em ? undefined : rings.find(g => g.d === S.sel);
      if (picked) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = S.col.accent;
        ctx.globalAlpha = 0.6 * picked.fade;
        ctx.beginPath();
        ctx.arc(c, c, picked.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (em) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = S.col.accent;
        const ring = rings.find(g => g.d === em.d);
        if (ring) {
          ctx.globalAlpha = 0.6 * ring.fade;
          ctx.beginPath();
          ctx.arc(c, c, ring.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        rings.forEach((g, i) => {
          const [x, y] = at(g.r, em.h * STEP + g.rot);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.stroke();
      }

      const key = em ? `${em.d}-${em.h}` : "";
      if (key !== S.popKey) {
        if (S.popKey && !S.reduced) { const [pd, ph] = S.popKey.split("-").map(Number); S.prev = { d: pd, h: ph, k: S.popK, t0: time }; }
        S.popKey = key; S.popT0 = time; S.popK = 1;
      }
      const pp = S.reduced ? 1 : clamp((time - S.popT0) / 460);
      if (pp < 1) more = true;
      let back = 1;
      if (S.prev) {
        const q = clamp((time - S.prev.t0) / 180);
        if (q >= 1 || (em && em.d === S.prev.d && em.h === S.prev.h)) S.prev = null;
        else { back = 1 + (S.prev.k - 1) * (1 - easeOut(q)); more = true; }
      }
      let tip: number[] | null = null;

      const tile = (x: number, y: number, a: number, hs: number) => {
        const sa = Math.sin(a) * hs, ca = Math.cos(a) * hs;
        ctx.moveTo(x + sa, y - ca);
        ctx.lineTo(x + ca, y + sa);
        ctx.lineTo(x - sa, y + ca);
        ctx.lineTo(x - ca, y - sa);
        ctx.closePath();
      };

      for (const g of rings) {
        const lv = S.levels[g.d];
        if (!lv) continue;
        const hs = HALF * g.r;
        for (let h = 0; h < 24; h++) {
          const a = h * STEP + g.rot;
          const [x, y] = at(g.r, a);
          const lit = S.reduced ? 1 : clamp((t - g.delay - h * 14) / 260);
          const future = g.d === 0 && h > S.now.hour;
          const dim = em && g.d !== em.d && h !== em.h ? 0.28 : 1;
          const tint = TINT[lv[h]];
          ctx.globalAlpha = g.fade * lit * dim * tint[1] * (future ? 0.4 : 1);
          ctx.fillStyle = S.col[tint[0]];
          const isEm = em && em.d === g.d && em.h === h;
          if (isEm) { tip = [x, y, a, hs, g.fade]; continue; }
          ctx.beginPath();
          tile(x, y, a, S.prev && S.prev.d === g.d && S.prev.h === h ? hs * back : hs);
          ctx.fill();
        }
        if (g.d === 0) {
          const a = (S.now.hour + S.now.min / 60 - 0.5) * STEP + g.rot;
          const r1 = g.r * (1 - HALF) - 2;
          const len = Math.max(4, size * 0.02);
          ctx.globalAlpha = g.fade * (S.reduced ? 1 : clamp((t - 600) / 400));
          ctx.strokeStyle = S.col.ink;
          ctx.lineWidth = 1;
          ctx.beginPath();
          const [x1, y1] = at(r1, a), [x2, y2] = at(r1 - len, a);
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      if (tip && em) {
        const [x, y, a, hs, fade] = tip;
        const k = S.reduced ? 1.6 : pop(pp);
        S.popK = k;
        const hk = hs * k;
        const aurora = ctx.createLinearGradient(x - hk, y - hk, x + hk, y + hk);
        aurora.addColorStop(0, S.col.bg);
        aurora.addColorStop(0.3, S.col.haze);
        aurora.addColorStop(0.65, S.col.orchid);
        aurora.addColorStop(1, S.col.indigo);
        ctx.globalAlpha = Math.max(fade, 0.5);
        ctx.fillStyle = aurora;
        ctx.shadowColor = "rgba(17,17,17,.3)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        ctx.beginPath();
        tile(x, y, a, hk);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        if (S.kbd) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = S.col.accent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          tile(x, y, a, hk + 3 * Math.SQRT2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (more) S.raf = requestAnimationFrame(frame);
    };

    const kick = () => { if (!S.raf) S.raf = requestAnimationFrame(frame); };
    kickRef.current = kick;

    const ro = new ResizeObserver(() => {
      const w = stage.clientWidth;
      if (!w) return;
      S.S = w;
      S.dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * S.dpr);
      cv.height = Math.round(w * S.dpr);
      kick();
    });
    ro.observe(stage);

    const start = () => { if (S.t0 < 0) { S.t0 = performance.now(); kick(); } };
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { start(); io?.disconnect(); } }, { threshold: 0.3 });
      io.observe(stage);
    } else start();

    const settle = (z: number) => {
      S.zT = clamp(Math.round(z), 0, S.zMax);
      S.last = 0;
      setAnchor(S.zT);
      kick();
    };
    const onWheel = (e: WheelEvent) => {
      const dz = (e.deltaY * (e.deltaMode === 1 ? 16 : 1)) / 160;
      const next = clamp(S.zT + dz, 0, S.zMax);
      if (next === S.zT) return;
      e.preventDefault();
      S.zT = next;
      setHover(null);
      setSel(null);
      if (S.snap) clearTimeout(S.snap);
      S.snap = setTimeout(() => settle(S.zT), 160);
      kick();
    };
    grid.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      ro.disconnect();
      io?.disconnect();
      grid.removeEventListener("wheel", onWheel);
      if (S.snap) clearTimeout(S.snap);
      if (S.raf) cancelAnimationFrame(S.raf);
      S.raf = 0;
    };
  }, []);

  useEffect(() => { kickRef.current(); });

  const pick = (x: number, y: number): Cell | null => {
    const S = st.current;
    if (!S.S) return null;
    const c = S.S / 2, dx = x - c, dy = y - c;
    const r = Math.hypot(dx, dy);
    const d = Math.round(Math.log(r / (S.r0 * S.S)) / LQ + S.z);
    if (d < 0 || d >= S.n) return null;
    const u = d - S.z;
    const rr = S.r0 * S.S * Math.pow(Q, u);
    if (u < -0.5 || rr > OUT * S.S) return null;
    const a = Math.atan2(dx, -dy) - (u * STEP) / 2;
    const h = ((Math.round(a / STEP) % 24) + 24) % 24;
    const ta = h * STEP + (u * STEP) / 2;
    if (Math.hypot(c + rr * Math.sin(ta) - x, c - rr * Math.cos(ta) - y) > HALF * rr * 1.5) return null;
    return { d, h };
  };
  const local = (e: ReactPointerEvent) => {
    const b = gridRef.current!.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };
  const same = (a: Cell | null, b: Cell | null) => (a && b ? a.d === b.d && a.h === b.h : a === b);

  const reveal = (d: number) => {
    const S = st.current;
    let z = S.zT;
    if (d < z) z = d;
    if (d > z + S.fit) z = d - S.fit;
    z = clamp(Math.round(z), 0, S.zMax);
    if (z !== S.zT) { S.zT = z; setAnchor(z); }
  };

  /** A finger is wider than a tile, so touch takes the nearest one by ring and angle. */
  const nearest = (x: number, y: number): Cell | null => {
    const S = st.current;
    if (!S.S) return null;
    const c = S.S / 2, dx = x - c, dy = y - c;
    const r = Math.hypot(dx, dy);
    if (r > OUT * S.S) return null;
    const last = Math.min(S.n - 1, Math.floor(S.z) + S.fit);
    const d = Math.round(clamp(Math.log(Math.max(1, r) / (S.r0 * S.S)) / LQ + S.z, Math.ceil(S.z - 0.5), last));
    const a = Math.atan2(dx, -dy) - ((d - S.z) * STEP) / 2;
    return { d, h: ((Math.round(a / STEP) % 24) + 24) % 24 };
  };
  const choose = (cell: Cell | null) => {
    setKbd(false);
    setSel(null);
    if (cell) { setActive(cell); setPinned(true); }
    else setPinned(false);
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const S = st.current;
    const p = local(e);
    if (e.pointerType === "touch") {
      if (!S.pts.has(e.pointerId)) return;
      S.pts.set(e.pointerId, p);
      if (S.pts.size === 2) {
        const [a, b] = [...S.pts.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (S.pinch) { S.raw = clamp(S.raw - Math.log(dist / S.pinch) / LQ, -2, S.zMax + 2); S.zT = band(S.raw, S.zMax); }
        S.pinch = dist;
        kickRef.current();
        return;
      }
      const g = press.current;
      if (!g || g.multi) return;
      // Sideways starts the scrub (up and down belongs to the page); after that the finger moves freely.
      if (!g.scrub && Math.abs(p.x - g.x) > 8 && Math.abs(p.x - g.x) > Math.abs(p.y - g.y)) g.scrub = true;
      if (g.scrub) {
        const cell = nearest(p.x, p.y);
        if (cell) { choose(cell); setTouching(true); }
      }
      return;
    }
    const c = pick(p.x, p.y);
    if (!same(c, hover)) setHover(c);
  };
  const onPointerDown = (e: ReactPointerEvent) => {
    const S = st.current;
    const p = local(e);
    if (e.pointerType === "touch") {
      S.pts.set(e.pointerId, p);
      if (S.pts.size === 2) { S.pinch = 0; S.raw = S.zT; if (press.current) press.current.multi = true; setTouching(false); return; }
      press.current = { ...p, scrub: false, multi: false };
      return;
    }
    choose(pick(p.x, p.y));
  };
  const onPointerEnd = (e: ReactPointerEvent) => {
    const S = st.current;
    if (!S.pts.delete(e.pointerId)) return;
    const g = press.current;
    if (e.type === "pointerup" && g && !g.scrub && !g.multi) choose(nearest(g.x, g.y));
    if (!S.pts.size) { press.current = null; setTouching(false); }
    if (S.pinch && S.pts.size < 2) {
      S.pinch = 0;
      S.zT = clamp(Math.round(S.zT), 0, S.zMax);
      setAnchor(S.zT);
      setSel(null);
      setPinned(false);
      kickRef.current();
    }
  };

  /** Day strip: the oldest day on the left, today on the right. */
  const goDay = (day: number) => {
    const d = Math.round(clamp(day, 0, n - 1));
    const S = st.current;
    S.zT = clamp(d, 0, S.zMax);
    S.last = 0;
    setAnchor(S.zT);
    setSel(d);
    setPinned(false);
    setKbd(false);
    kickRef.current();
  };
  const railDay = (e: ReactPointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    goDay(n - 1 - Math.floor(clamp((e.clientX - b.left) / b.width, 0, 0.999) * n));
  };
  const onRailKey = (e: KeyboardEvent) => {
    const to = ({ ArrowLeft: front + 1, ArrowDown: front + 1, ArrowRight: front - 1, ArrowUp: front - 1, PageDown: front + 7, PageUp: front - 7, Home: n - 1, End: 0 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goDay(to);
  };

  const open = pinned || sel !== null;
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return;
      setPinned(false);
      setSel(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    let d = Math.min(active.d, n - 1), h = active.h;
    switch (e.key) {
      case "ArrowRight": h = (h + 1) % 24; break;
      case "ArrowLeft": h = (h + 23) % 24; break;
      case "ArrowDown": d = Math.min(n - 1, d + 1); break;
      case "ArrowUp": d = Math.max(0, d - 1); break;
      case "PageDown": d = Math.min(n - 1, d + 7); break;
      case "PageUp": d = Math.max(0, d - 7); break;
      case "Home": h = 0; break;
      case "End": h = 23; break;
      case "Escape": setKbd(false); setPinned(false); setSel(null); return;
      default: return;
    }
    e.preventDefault();
    setHover(null);
    setSel(null);
    setKbd(true);
    setActive({ d, h });
    reveal(d);
  };

  const home = () => {
    const S = st.current;
    S.zT = 0;
    setAnchor(0);
    setPinned(false);
    setSel(null);
    setActive({ d: 0, h: now.hour });
    kickRef.current();
  };

  const holePct = `${(2 * (1 - HALF) * r0 - 0.012) * 100}%`;
  const top = Math.max(1, ...totals);

  return (
    <div ref={rootRef} className={`maito-activity-tunnel-root${className ? ` ${className}` : ""}`}>
      <div ref={stageRef} className="maito-activity-tunnel-stage">
        <div
          ref={gridRef}
          className="maito-activity-tunnel-grid"
          role="grid"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-activedescendant={cellId(active.d < n ? active : { d: 0, h: active.h })}
          onKeyDown={onKeyDown}
          onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setKbd(true); }}
          onBlur={() => { setKbd(false); setPinned(false); }}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onPointerLeave={e => { onPointerEnd(e); setHover(null); }}
        >
          <canvas ref={canvasRef} className="maito-activity-tunnel-canvas" aria-hidden="true" />
          <div className="maito-activity-tunnel-sr">{rows}</div>
        </div>
        <button type="button" className="maito-activity-tunnel-hole" style={{ width: holePct }} tabIndex={-1} aria-label="Back to today" onClick={home}>
          <b ref={numRef} className="maito-activity-tunnel-value">{String(firstValue)}</b>
          <span className="maito-activity-tunnel-day">{dayName(shown ? shown.d : front)}</span>
          {shown && <span className="maito-activity-tunnel-day">{hourText(shown.h)}</span>}
        </button>
        {touching && shown && (
          <div className="maito-activity-tunnel-peek" aria-hidden="true">{`${dayName(shown.d)} ${hourText(shown.h)} · ${holeValue} ${unit}`}</div>
        )}
      </div>
      <div
        className="maito-activity-tunnel-rail"
        role="slider"
        tabIndex={0}
        aria-label="Day"
        aria-valuemin={0}
        aria-valuemax={n - 1}
        aria-valuenow={n - 1 - front}
        aria-valuetext={`${dayName(front)}: ${totals[front]} ${unit}`}
        onKeyDown={onRailKey}
        onPointerDown={e => { railDrag.current = true; e.currentTarget.setPointerCapture(e.pointerId); if (e.pointerType !== "touch") railDay(e); }}
        onPointerMove={e => { if (railDrag.current) railDay(e); }}
        onPointerUp={e => { if (railDrag.current) railDay(e); railDrag.current = false; }}
        onPointerCancel={() => { railDrag.current = false; }}
      >
        {totals.map((_, i) => {
          const d = n - 1 - i;
          return (
            <span key={d} className="maito-activity-tunnel-slot" data-on={d === front ? "" : undefined} data-near={d >= safeAnchor && d <= safeAnchor + fit ? "" : undefined}>
              <span className="maito-activity-tunnel-bar" style={{ height: `${12 + 88 * (totals[d] / top)}%` }} />
            </span>
          );
        })}
      </div>
      <div className="maito-activity-tunnel-sr" aria-live="polite">{`${dayName(front)}: ${totals[front]} ${unit}`}</div>
    </div>
  );
}
