// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import "./ChalkLasso.css";
import "../../tokens.css";

type P2 = [number, number];
type Box = { x: number; y: number; w: number; h: number };
type Vars = CSSProperties & Record<`--${string}`, string>;

const NS = "http://www.w3.org/2000/svg";
const N = 96;
const f1 = (n: number) => n.toFixed(1);

/* n points spread evenly along a closed polygon */
function resample(poly: P2[]): P2[] {
  const pts = poly.concat([poly[0]]), L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = L[L.length - 1] || 1, out: P2[] = [];
  for (let k = 0, j = 1; k < N; k++) {
    const d = (total * k) / N;
    while (j < L.length - 1 && L[j] < d) j++;
    const t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]);
  }
  return out;
}
function openD(p: P2[]) {
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 1; i < p.length; i++) d += `L${f1(p[i][0])} ${f1(p[i][1])}`;
  return d;
}
function closedD(p: P2[]) {
  const n = p.length, mid = (i: number) => `${f1((p[i][0] + p[(i + 1) % n][0]) / 2)} ${f1((p[i][1] + p[(i + 1) % n][1]) / 2)}`;
  let d = `M${mid(n - 1)}`;
  for (let i = 0; i < n; i++) d += `Q${f1(p[i][0])} ${f1(p[i][1])} ${mid(i)}`;
  return d + "Z";
}
const area = (p: P2[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
function inside(pt: P2, poly: P2[]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function roundCorners(p: P2[], R: number): P2[] {
  const out: P2[] = [];
  p.forEach((v, i) => {
    const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length];
    const la = Math.hypot(a[0] - v[0], a[1] - v[1]) || 1, lb = Math.hypot(b[0] - v[0], b[1] - v[1]) || 1, r = Math.min(R, la / 2, lb / 2);
    const s0 = [v[0] + ((a[0] - v[0]) / la) * r, v[1] + ((a[1] - v[1]) / la) * r], s1 = [v[0] + ((b[0] - v[0]) / lb) * r, v[1] + ((b[1] - v[1]) / lb) * r];
    for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; out.push([u * u * s0[0] + 2 * u * t * v[0] + t * t * s1[0], u * u * s0[1] + 2 * u * t * v[1] + t * t * s1[1]]); }
  });
  return out;
}
/* small swell against the move, then a spring into place */
function relax(t: number) {
  const a = 0.16;
  if (t < a) return -0.07 * Math.sin((Math.PI * t) / a);
  const u = (t - a) / (1 - a) - 1, c = 1.4;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

export interface ChalkLassoProps {
  photos?: number;
  columns?: number;
}

export function ChalkLasso({ photos = 6, columns = 3 }: ChalkLassoProps) {
  const n = Math.max(3, Math.min(9, Math.round(photos)));
  const cols = Math.max(2, Math.min(4, Math.round(columns)));
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const stage = stageRef.current, svg = svgRef.current, liveEl = liveRef.current;
    if (!stage || !svg || !liveEl) return;
    const live: HTMLElement = liveEl;
    const grid = stage.firstElementChild as HTMLDivElement;
    const tiles = Array.from(grid.children) as HTMLDivElement[];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sel = new Set<number>(), loops = new Map<string, SVGPathElement>(), rafs = new Set<number>(), timers: number[] = [];
    const rectOf = (i: number): Box => ({ x: tiles[i].offsetLeft, y: tiles[i].offsetTop, w: tiles[i].offsetWidth, h: tiles[i].offsetHeight });
    const newPath = (cls: string) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("class", cls);
      svg.appendChild(p);
      return p;
    };
    const fade = (p: SVGPathElement) => {
      if (reduce) { p.remove(); return; }
      p.classList.remove("maito-chalk-lasso-in");
      p.classList.add("maito-chalk-lasso-out");
      timers.push(window.setTimeout(() => p.remove(), 200));
    };

    /* one loop per 4-connected cluster of selected tiles */
    function clusters() {
      const left = new Set(sel), out: number[][] = [];
      while (left.size) {
        const first = left.values().next().value as number, q = [first], group: number[] = [];
        left.delete(first);
        while (q.length) {
          const i = q.pop() as number;
          group.push(i);
          for (const j of [i - 1, i + 1, i - cols, i + cols]) {
            if (!left.has(j)) continue;
            if ((j === i - 1 || j === i + 1) && Math.floor(j / cols) !== Math.floor(i / cols)) continue;
            left.delete(j); q.push(j);
          }
        }
        out.push(group.sort((a, b) => a - b));
      }
      return out;
    }
    function loopFor(group: number[]): P2[] {
      const pad = 6, set = new Set(group), has = (r: number, k: number) => k >= 0 && k < cols && set.has(r * cols + k);
      const edges = new Map<string, { to: string; h: boolean; v: number }>();
      for (const i of group) {
        const r = Math.floor(i / cols), k = i % cols, t = rectOf(i);
        if (!has(r - 1, k)) edges.set(`${k},${r}`, { to: `${k + 1},${r}`, h: true, v: t.y - pad });
        if (!has(r, k + 1)) edges.set(`${k + 1},${r}`, { to: `${k + 1},${r + 1}`, h: false, v: t.x + t.w + pad });
        if (!has(r + 1, k)) edges.set(`${k + 1},${r + 1}`, { to: `${k},${r + 1}`, h: true, v: t.y + t.h + pad });
        if (!has(r, k - 1)) edges.set(`${k},${r + 1}`, { to: `${k},${r}`, h: false, v: t.x - pad });
      }
      const start = edges.keys().next().value as string, seq: { to: string; h: boolean; v: number }[] = [];
      let key = start;
      do { const e = edges.get(key); if (!e) break; seq.push(e); key = e.to; } while (key !== start && seq.length <= edges.size);
      const pts: P2[] = [];
      seq.forEach((e, i) => { const nx = seq[(i + 1) % seq.length]; if (e.h !== nx.h) pts.push(e.h ? [nx.v, e.v] : [e.v, nx.v]); });
      return resample(roundCorners(pts, 22));
    }

    /* the freehand stroke relaxes into the neat loop */
    function morph(p: SVGPathElement, from: P2[], to: P2[]) {
      const a = resample(from);
      let b = to.slice();
      if (area(a) * area(b) < 0) b.reverse();
      let s = 0, best = Infinity;
      b.forEach((q, i) => { const d = Math.hypot(q[0] - a[0][0], q[1] - a[0][1]); if (d < best) { best = d; s = i; } });
      b = b.slice(s).concat(b.slice(0, s));
      const t0 = performance.now(), dur = 560;
      let id = 0;
      const step = (now: number) => {
        rafs.delete(id);
        if (!p.isConnected) return;
        const t = Math.min(1, (now - t0) / dur), e = relax(t);
        p.setAttribute("d", closedD(t < 1 ? a.map((q, i) => [q[0] + (b[i][0] - q[0]) * e, q[1] + (b[i][1] - q[1]) * e] as P2) : to));
        if (t < 1) { id = requestAnimationFrame(step); rafs.add(id); }
      };
      id = requestAnimationFrame(step);
      rafs.add(id);
    }

    function sync(lasso?: { path: SVGPathElement; pts: P2[]; hit: number[] }) {
      tiles.forEach((t, i) => {
        const on = sel.has(i), was = t.getAttribute("aria-selected") === "true";
        const order = lasso && on && !was ? lasso.hit.indexOf(i) : -1;
        t.style.setProperty("--cl-d", order >= 0 && !reduce ? `${220 + order * 35}ms` : "0ms");
        t.setAttribute("aria-selected", String(on));
      });
      const groups = clusters(), keys = new Set(groups.map(g => g.join(",")));
      loops.forEach((p, k) => { if (!keys.has(k)) { fade(p); loops.delete(k); } });
      let free = lasso;
      groups.forEach(g => {
        const key = g.join(",");
        if (loops.has(key)) return;
        const pts = loopFor(g);
        let p: SVGPathElement;
        if (free && !reduce && g.some(i => free!.hit.includes(i))) {
          p = free.path;
          morph(p, free.pts, pts);
          free = undefined;
        } else {
          p = newPath("maito-chalk-lasso-loop maito-chalk-lasso-in");
          p.setAttribute("d", closedD(pts));
        }
        loops.set(key, p);
      });
      if (free) fade(free.path);
      live.textContent = sel.size ? `${sel.size} selected` : "None selected";
    }

    let drag: { x: number; y: number; touch: boolean; tile: number; pts: P2[] | null; path: SVGPathElement | null; shift: boolean; centers: P2[] } | null = null;
    /* a thumb can also just swipe through tiles: a fairly straight stroke picks what it crosses */
    const straight = (pts: P2[]) => {
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const a = pts[0], b = pts[pts.length - 1];
      return Math.hypot(b[0] - a[0], b[1] - a[1]) > len * 0.75;
    };
    const crossed = (i: number, c: P2, pts: P2[]) => {
      const reach = tiles[i].offsetWidth * 0.3;
      return pts.some((b, k) => {
        if (!k) return false;
        const a = pts[k - 1], dx = b[0] - a[0], dy = b[1] - a[1];
        const t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(a[0] + dx * t - c[0], a[1] + dy * t - c[1]) < reach;
      });
    };
    const arm = (pts: P2[] | null) => {
      const hit: number[] = [];
      const swipe = !!pts && !!drag?.touch && straight(pts);
      tiles.forEach((t, i) => {
        const on = !!pts && pts.length > 2 && !!drag && (swipe ? crossed(i, drag.centers[i], pts) : inside(drag.centers[i], pts));
        if (on) hit.push(i);
        t.toggleAttribute("data-armed", on);
      });
      return hit;
    };
    const local = (e: PointerEvent): P2 => { const s = stage.getBoundingClientRect(); return [e.clientX - s.left, e.clientY - s.top]; };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const [x, y] = local(e), tile = (e.target as Element).closest(".maito-chalk-lasso-tile");
      drag = { x, y, touch: e.pointerType === "touch", tile: tile ? tiles.indexOf(tile as HTMLDivElement) : -1, pts: null, path: null, shift: e.shiftKey,
        centers: tiles.map((_, i) => { const r = rectOf(i); return [r.x + r.w / 2, r.y + r.h / 2] as P2; }) };
      stage.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const [x, y] = local(e);
      if (!drag.pts) {
        if (Math.hypot(x - drag.x, y - drag.y) < 8) return;
        drag.pts = [[drag.x, drag.y]];
        drag.path = newPath("maito-chalk-lasso-loop");
        stage.classList.add("maito-chalk-lasso-drawing");
      }
      const l = drag.pts[drag.pts.length - 1];
      if (Math.hypot(x - l[0], y - l[1]) < 3) return;
      drag.pts.push([x, y]);
      drag.path?.setAttribute("d", openD(drag.pts));
      arm(drag.pts);
    };
    const onUp = () => {
      const d = drag;
      if (!d) return;
      const hit = arm(d.pts);
      drag = null;
      arm(null);
      stage.classList.remove("maito-chalk-lasso-drawing");
      if (!d.pts || !d.path) {
        if (d.tile >= 0) { if (sel.has(d.tile)) sel.delete(d.tile); else sel.add(d.tile); sync(); }
        return;
      }
      if (!hit.length) { fade(d.path); return; }
      if (!d.shift) sel.clear();
      hit.forEach(i => sel.add(i));
      sync({ path: d.path, pts: d.pts, hit });
    };
    const onCancel = () => { drag?.path?.remove(); drag = null; arm(null); stage.classList.remove("maito-chalk-lasso-drawing"); };
    const onKey = (e: KeyboardEvent) => {
      const i = tiles.indexOf(e.target as HTMLDivElement);
      if (i < 0) return;
      const move = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols } as Record<string, number>)[e.key];
      if (move !== undefined) { e.preventDefault(); const j = i + move; if (j >= 0 && j < tiles.length) tiles[j].focus(); return; }
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (e.shiftKey) { const j = i + 1 < tiles.length ? i + 1 : i - 1; sel.add(i); sel.add(j); sync(); tiles[j].focus(); }
        else { if (sel.has(i)) sel.delete(i); else sel.add(i); sync(); }
      }
      if (e.key === "Escape" && sel.size) { e.preventDefault(); sel.clear(); sync(); live.textContent = "Selection cleared"; }
    };

    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onCancel);
    grid.addEventListener("keydown", onKey);

    let lastW = stage.clientWidth;
    const ro = new ResizeObserver(() => {
      const w = stage.clientWidth;
      if (Math.abs(w - lastW) < 1) return;
      lastW = w;
      loops.forEach((p, k) => p.setAttribute("d", closedD(loopFor(k.split(",").map(Number)))));
    });
    ro.observe(stage);

    return () => {
      ro.disconnect();
      timers.forEach(clearTimeout);
      rafs.forEach(cancelAnimationFrame);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onCancel);
      grid.removeEventListener("keydown", onKey);
      svg.replaceChildren();
      stage.classList.remove("maito-chalk-lasso-drawing");
      tiles.forEach(t => { t.setAttribute("aria-selected", "false"); t.removeAttribute("data-armed"); });
    };
  }, [n, cols]);

  return (
    <div ref={stageRef} className="maito-chalk-lasso-root" style={{ "--cl-cols": String(cols) } as Vars}>
      <div className="maito-chalk-lasso-grid" role="listbox" aria-multiselectable="true" aria-label="Items">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="maito-chalk-lasso-tile" tabIndex={0} role="option" aria-selected="false" aria-label={`Item ${i + 1}`} />
        ))}
      </div>
      <svg ref={svgRef} className="maito-chalk-lasso-layer" aria-hidden="true" />
      <p ref={liveRef} className="maito-chalk-lasso-sr" aria-live="polite" />
    </div>
  );
}
