// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import "./HomewardGlobe.css";
import "../../tokens.css";

const p = "maito-homeward-globe";
const LAND = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAfAP8DAAAAAAAAAAAAAAAAAAAAAADo//z//wcAAAAAAAACAAAAAAAAAAAAhvvw//8PAPABAAAAwAMAAAAAAAAAwADkw////wEABAAAAABgAAAAAAAAAADAUT8A/v8PAAAAAAwA/j8AuAEAAAAAcBHtDcD/fwAAAAAwAPz/fwMAABCAAQD5w/wD8P8FAAAMAIL7//////9/AP//////////////B/D/SAAAAAAAQID//////////////x8AKAAEAAAAAAAA8///////////////YCgAAAAAAAAAAADw/////wEs4AEAAHz+////////////gL////8HeAAcAADg5///////////9ADgAf7/f4AnAAAAAH78////////H0QAAAiA//8f8AcAAIBB4////////38ADwAQAOD//5//AQAAHAT/////////A3AAAAAA/v//+T8AAGDz//////////8DAQAAAMD/////AwAAsP//////////LwAAAAAA6P///2IAAAD+//////////8CAAAAAAD///8/CAAA4P//////////JwAAAAAA8P///wYAAAD+/unz/////z8AAAAAAAD///8HAAAA/pgPPP//////MQAAAAAA8P//PwAAAMBD9v7n/////wcBAAAAAAD///8AAAAAPkD7f/7///8hEAAAAAAA4P//DwAAAIDhAv/n////f8YAAAAAAAD8//8AAAAA+AdE//////8jDwAAAAAAgP//AwAAAMD/APD/////PxgAAAAAAADw/x8AAAAA/n/v//////8HAAAAAAAAAPwDAgAAAOD////7////fwAAAAAAAACgHyAAAACA//9/f/7///8DAAAAAAAAAPQBAAAAAPj//+cv+P//PwAAAAAAAAAAHjAAAADA/////g/+//8EAAAAAAAAAOBhCAAAAP7//99/4D//AAAAAAAAAAAAPAMEAADA////+Qf84BcAAAAAAAAAAAA/AAAAAPz//58fgAf+QAAAAAAAAAAAAA8AAADg////ewA4gA8EAAAAAAAAAADAAAAAAPz//38BgAP4QQAAAAAAAAAAAAgPAADA////zwAwgAwQAAAAAAAAAAAA9Q8AAPj///8HAAVIAAAAAAAAAAAAAID/AQAA////fwBAAAAQAAAAAAAAAAAA+P8AAGDh//8DAAA0GAAAAAAAAAAAAID/HwAAAPj/HwAAgMIBAAAAAAAAAAAA/P8BAACA//8AAAAYXgAAAAAAAAAAAMD/fwAAAPz/BwAAAOOBAQAAAAAAAAAA/P8/AACA/z8AAABgbtQBAAAAAAAAAOD//w8AAPD/AwAAAAQIeAAAAAAAAAAA/P//AQAA/z8AAACAA4APAQAAAAAAAID//w8AAPD/AwAAAAARsEAAAAAAAAAA+P9/AAAA/j8AAAAAAAAAAAAAAAAAAAD//wcAAPD/QwAAAACAIwAAAAAAAAAA8P9/AAAA/z8EAAAAAD8GIAAAAAAAAAD8/wMAAPD/cQAAAAD4ZwAAAAAAAAAAgP8/AAAA/w8HAAAAgP8HAAAAAAAAAAD4/wMAAOD/MAAAAAD//wEBAAAAAAAAgP8PAAAA/g8DAAAA+P8fAAAAAAAAAAD4PwAAAOB/EAAAAID//wMAAAAAAAAAgP8DAAAA/AMAAAAA+P9/AAAAAAAAAAD8HwAAAMA/AAAAAID//wcAAAAAAAAAwP8BAAAA+AEAAAAA8P9/AAAAAAAAAAD8DwAAAIAPAAAAAAAP/gMAAAAAAAAAwB8AAAAAAAAAAAAAEIAfAAEAAAAAAAD+AwAAAAAAAAAAAAAA8AEgAAAAAAAA4AcAAAAAAAAAAAAAAAAAAAYAAAAAAABeAAAAAAAAAAAAAAAAwAAwAAAAAAAAwAMAAAAAAAAAAAAAAAAIgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAMAAAAAAAA4AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAABAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAB4AEDwn/8HAAAAAAAAAAAwAAAAAACA/P/h/////w8AAAAAAAAAwAcAAAD4////z///////PwAAAAAAHALwAACA//////////////8HAADw/y///wMAAP7/////////////HwAA+P///38AAID///////////////8AAPL/////BwAO////////////////DwAA8P////8HEPD//////////////z8AAOD/////////////////////////HwDgPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const MASK_W = 180;
const MASK_H = 90;
const RAD = Math.PI / 180;
const EASE = (k: number) => 1 - Math.pow(1 - k, 4);
const BACK = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
/** Globe radius as a share of the canvas, so lifted arcs stay inside it. */
const FILL = 0.4;
const SPRING_K = 110;
const SPRING_C = 2 * 0.6 * Math.sqrt(SPRING_K);
const LAT_LIMIT = 1;
const DRAW_MS = 700;
const DRAW_DELAY = 180;
const STAGGER_MS = 30;
const RETRACT_MS = 220;
const RING_DELAY = 320;
const RING_MS = 800;

/* A token as a colour the canvas accepts: color-mix() is computed by the browser first. */
function tokenColor(host: Element, name: string): string {
  const probe = document.createElement("i");
  probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden";
  probe.style.color = `var(${name})`;
  host.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}

export type HomewardCity = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

export type HomewardGlobeProps = {
  cities?: HomewardCity[];
  home?: string;
  onHomeChange?: (id: string) => void;
  className?: string;
};

export const DEFAULT_CITIES: HomewardCity[] = [
  { id: "mex", name: "Mexico City", lat: 19.4, lon: -99.1 },
  { id: "bog", name: "Bogotá", lat: 4.7, lon: -74.1 },
  { id: "lis", name: "Lisbon", lat: 38.7, lon: -9.1 },
  { id: "mad", name: "Madrid", lat: 40.4, lon: -3.7 },
  { id: "sao", name: "São Paulo", lat: -23.5, lon: -46.6 },
  { id: "nyc", name: "New York", lat: 40.7, lon: -74 },
  { id: "lax", name: "Los Angeles", lat: 34, lon: -118.2 },
  { id: "bue", name: "Buenos Aires", lat: -34.6, lon: -58.4 },
  { id: "lim", name: "Lima", lat: -12, lon: -77 },
  { id: "lon", name: "London", lat: 51.5, lon: -0.1 },
  { id: "ber", name: "Berlin", lat: 52.5, lon: 13.4 },
  { id: "tor", name: "Toronto", lat: 43.7, lon: -79.4 },
  { id: "tyo", name: "Tokyo", lat: 35.7, lon: 139.7 },
];

type V3 = [number, number, number];
type View = { lon: number; lat: number };

const vec = (lat: number, lon: number): V3 => {
  const f = lat * RAD;
  const l = lon * RAD;
  return [Math.cos(f) * Math.sin(l), Math.sin(f), Math.cos(f) * Math.cos(l)];
};

function rotate([x, y, z]: V3, v: View): V3 {
  const cl = Math.cos(v.lon);
  const sl = Math.sin(v.lon);
  const x1 = x * cl - z * sl;
  const z1 = x * sl + z * cl;
  const cf = Math.cos(v.lat);
  const sf = Math.sin(v.lat);
  return [x1, y * cf - z1 * sf, y * sf + z1 * cf];
}

function slerp(a: V3, b: V3, t: number): V3 {
  const d = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(d);
  if (w < 1e-4) return a;
  const s = Math.sin(w);
  const ka = Math.sin((1 - t) * w) / s;
  const kb = Math.sin(t * w) / s;
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
}

/** Land dots only: the sea is the white disc. */
function buildDots(): Float32Array {
  const bits = Uint8Array.from(atob(LAND), (c) => c.charCodeAt(0));
  const xs: number[] = [];
  for (let lat = -88; lat <= 88; lat += 2) {
    const n = Math.max(1, Math.round(180 * Math.cos(lat * RAD)));
    const row = Math.min(MASK_H - 1, Math.floor((90 - lat) / 2));
    for (let k = 0; k < n; k++) {
      const lon = -180 + (k + 0.5) * (360 / n);
      const col = Math.min(MASK_W - 1, Math.floor((lon + 180) / 2));
      const i = row * MASK_W + col;
      if ((bits[i >> 3] >> (i & 7)) & 1) xs.push(...vec(lat, lon));
    }
  }
  return new Float32Array(xs);
}

const toView = (c: HomewardCity): View => ({ lon: c.lon * RAD, lat: Math.max(-50, Math.min(50, c.lat - 14)) * RAD });
const shortest = (a: number, b: number) => a + ((((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Past the tilt limit the globe follows the pointer with growing resistance. */
const band = (x: number) => {
  const over = Math.abs(x) - LAT_LIMIT;
  if (over <= 0) return x;
  return Math.sign(x) * (LAT_LIMIT + (1 - 1 / (over / 0.3 + 1)) * 0.3);
};

export function HomewardGlobe({
  cities = DEFAULT_CITIES,
  home: homeProp = "mex",
  onHomeChange,
  className,
}: HomewardGlobeProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [home, setHome] = useState(homeProp);
  const [hover, setHover] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);
  const [said, setSaid] = useState("");

  useEffect(() => setHome(homeProp), [homeProp]);

  const dots = useMemo(buildDots, []);
  const byId = useMemo(() => new Map(cities.map((c) => [c.id, c])), [cities]);
  const homeCity = byId.get(home) ?? cities[0];

  const live = useRef({
    cities,
    home: homeCity,
    prevHome: homeCity,
    hover: null as string | null,
    view: toView(homeCity),
    vel: { lon: 0, lat: 0 },
    target: null as View | null,
    drag: null as null | { x: number; y: number; t: number; m: number; raw: number },
    prog: [] as number[],
    prev: [] as number[],
    hov: [] as number[],
    clock: 0,
    ring: RING_MS,
    size: 0,
    redraw: null as null | (() => void),
    wake: null as null | (() => void),
  });
  live.current.cities = cities;
  live.current.hover = hover;

  function turnTo(c: HomewardCity, kick: boolean) {
    const s = live.current;
    const to = toView(c);
    const lon = shortest(s.view.lon, to.lon);
    if (reduced()) {
      s.view = { lon, lat: to.lat };
      s.vel = { lon: 0, lat: 0 };
      s.target = null;
      return;
    }
    s.target = { lon, lat: to.lat };
    // Anticipation: a short push away from the destination before the spring pulls the globe home.
    if (kick) s.vel = { lon: s.vel.lon - Math.sign(lon - s.view.lon) * 1.5, lat: s.vel.lat };
    s.wake?.();
  }

  useEffect(() => {
    const s = live.current;
    if (s.home.id === homeCity.id) {
      s.home = homeCity;
      return;
    }
    s.prevHome = s.home;
    s.home = homeCity;
    if (reduced()) {
      s.prev = [];
      s.prog = [];
    } else {
      s.prev = s.prog;
      s.prog = s.cities.map(() => 0);
      s.clock = 0;
      s.ring = -RING_DELAY;
    }
    turnTo(homeCity, true);
    setSaid(`Home: ${homeCity.name}`);
  }, [homeCity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const root = rootRef.current;
    if (!canvas || !wrap || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const s = live.current;
    const still = reduced();
    const tok = (n: string) => tokenColor(root, `--hg-${n}`);
    const C = { bg: tok("bg"), land: tok("ink-2"), arc: tok("accent"), haze: tok("haze"), orchid: tok("orchid"), indigo: tok("indigo") };
    let raf = 0;
    let last = 0;
    s.prog = s.cities.map(() => (still ? 1 : 0));
    s.clock = 0;

    const fit = () => {
      const w = Math.round(wrap.clientWidth);
      if (w === s.size || w === 0) return;
      s.size = w;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = w * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      const W = s.size;
      const R = W * FILL;
      const cx = W / 2;
      const cy = W / 2;
      ctx.clearRect(0, 0, W, W);
      const v = s.view;
      const cl = Math.cos(v.lon), sl = Math.sin(v.lon), cf = Math.cos(v.lat), sf = Math.sin(v.lat);
      const dot = Math.max(1.5, Math.min(2.4, R / 60));
      ctx.fillStyle = C.land;
      ctx.globalAlpha = 0.42;
      for (let i = 0; i < dots.length; i += 3) {
        const x = dots[i], y = dots[i + 1], z = dots[i + 2];
        const x1 = x * cl - z * sl;
        const z1 = x * sl + z * cl;
        const z2 = y * sf + z1 * cf;
        if (z2 <= 0.02) continue;
        const y2 = y * cf - z1 * sf;
        const r = dot * (0.5 + 0.5 * z2);
        ctx.fillRect(cx + x1 * R - r / 2, cy - y2 * R - r / 2, r, r);
      }
      ctx.globalAlpha = 1;

      const proj = (q: V3): [number, number, boolean] => {
        const [x, y, z] = rotate(q, v);
        return [cx + x * R, cy - y * R, z > 0 || x * x + y * y > 1];
      };

      ctx.lineCap = "round";
      const arcsFor = (target: HomewardCity, prog: number[], withDots: boolean) => {
        const hv = vec(target.lat, target.lon);
        s.cities.forEach((c, n) => {
          if (c.id === target.id) return;
          const a = vec(c.lat, c.lon);
          const h = s.hov[n] ?? 0;
          const k = EASE(Math.min(1, Math.max(0, prog[n] ?? 1)));
          if (k > 0) {
            const span = Math.acos(Math.min(1, a[0] * hv[0] + a[1] * hv[1] + a[2] * hv[2]));
            const lift = Math.min(0.2, 0.06 + span * 0.1);
            ctx.strokeStyle = C.arc;
            ctx.globalAlpha = 0.5 + 0.5 * h;
            ctx.lineWidth = 1.5 + 0.7 * h;
            ctx.beginPath();
            const steps = 48;
            let pen = false;
            for (let i = 0; i <= steps * k; i++) {
              const t = i / steps;
              const b = slerp(a, hv, t);
              const up = 1 + Math.sin(Math.PI * t) * lift;
              const pt = proj([b[0] * up, b[1] * up, b[2] * up]);
              if (pt[2]) {
                if (pen) ctx.lineTo(pt[0], pt[1]);
                else ctx.moveTo(pt[0], pt[1]);
                pen = true;
              } else pen = false;
            }
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          if (!withDots) return;
          const o = proj(a);
          if (!o[2]) return;
          const r = 3 + 1.5 * h;
          ctx.fillStyle = C.bg;
          ctx.beginPath();
          ctx.arc(o[0], o[1], r + 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = C.arc;
          ctx.beginPath();
          ctx.arc(o[0], o[1], r, 0, Math.PI * 2);
          ctx.fill();
        });
      };
      if (s.prev.some((k) => k > 0)) arcsFor(s.prevHome, s.prev, false);
      arcsFor(s.home, s.prog, true);

      // Home marker: an aurora ring that lands with a spring and sends out one ripple.
      const hp = proj(vec(s.home.lat, s.home.lon));
      if (hp[2]) {
        const t = s.ring;
        const land = t >= RING_MS ? 1 : t <= 0 ? 0.5 : 0.5 + 0.5 * BACK(Math.min(1, t / 480));
        const r = 7 * land;
        const g = ctx.createLinearGradient(hp[0] - r, hp[1] - r, hp[0] + r, hp[1] + r);
        g.addColorStop(0, C.haze);
        g.addColorStop(0.5, C.orchid);
        g.addColorStop(1, C.indigo);
        ctx.fillStyle = C.bg;
        ctx.beginPath();
        ctx.arc(hp[0], hp[1], r + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = g;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hp[0], hp[1], r, 0, Math.PI * 2);
        ctx.stroke();
        if (t > 0 && t < RING_MS) {
          const e = EASE(t / RING_MS);
          ctx.globalAlpha = 0.7 * (1 - e);
          ctx.strokeStyle = C.orchid;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(hp[0], hp[1], 7 + e * 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    };

    const tick = (now: number) => {
      const ms = Math.min(48, now - last);
      const dt = ms / 1000;
      last = now;
      let busy = false;
      const v = s.view;
      if (s.drag) busy = true;
      else if (s.target) {
        const t = s.target;
        s.vel.lon += (-SPRING_K * (v.lon - t.lon) - SPRING_C * s.vel.lon) * dt;
        s.vel.lat += (-SPRING_K * (v.lat - t.lat) - SPRING_C * s.vel.lat) * dt;
        v.lon += s.vel.lon * dt;
        v.lat += s.vel.lat * dt;
        if (Math.abs(v.lon - t.lon) + Math.abs(v.lat - t.lat) < 4e-4 && Math.abs(s.vel.lon) + Math.abs(s.vel.lat) < 4e-3) {
          s.view = { ...t };
          s.vel = { lon: 0, lat: 0 };
          s.target = null;
        } else busy = true;
      } else {
        // Free coast: the release velocity decays; past the tilt limit a spring brings the globe back.
        const f = Math.exp(-3.2 * dt);
        v.lon += s.vel.lon * dt;
        s.vel.lon *= f;
        if (Math.abs(s.vel.lon) < 2e-3) s.vel.lon = 0;
        const edge = Math.max(-LAT_LIMIT, Math.min(LAT_LIMIT, v.lat));
        if (edge !== v.lat) {
          s.vel.lat += (-SPRING_K * (v.lat - edge) - 2 * Math.sqrt(SPRING_K) * s.vel.lat) * dt;
          v.lat += s.vel.lat * dt;
          if (Math.abs(v.lat - edge) < 4e-4 && Math.abs(s.vel.lat) < 4e-3) {
            v.lat = edge;
            s.vel.lat = 0;
          }
        } else {
          v.lat += s.vel.lat * dt;
          s.vel.lat *= f;
          if (Math.abs(s.vel.lat) < 2e-3) s.vel.lat = 0;
        }
        if (s.vel.lon || s.vel.lat || edge !== v.lat) busy = true;
      }

      s.clock += ms;
      s.cities.forEach((c, n) => {
        const at = DRAW_DELAY + n * STAGGER_MS;
        const k = s.prog[n] ?? 1;
        if (k < 1) {
          if (s.clock > at) s.prog[n] = Math.min(1, k + ms / DRAW_MS);
          busy = true;
        }
        if ((s.prev[n] ?? 0) > 0) {
          s.prev[n] = Math.max(0, s.prev[n] - ms / RETRACT_MS);
          busy = true;
        }
        const want = s.hover === c.id ? 1 : 0;
        const h = s.hov[n] ?? 0;
        if (h !== want) {
          s.hov[n] = want > h ? Math.min(1, h + ms / 140) : Math.max(0, h - ms / 140);
          busy = true;
        }
      });
      if (s.ring < RING_MS) {
        s.ring += ms;
        busy = true;
      }
      draw();
      raf = busy ? requestAnimationFrame(tick) : 0;
    };

    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    fit();
    if (still) {
      s.redraw = () => {
        s.hov = s.cities.map((c) => (s.hover === c.id ? 1 : 0));
        draw();
      };
    } else {
      s.wake = () => {
        if (raf) return;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };
      s.wake();
    }
    return () => {
      s.redraw = null;
      s.wake = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [dots]);

  useEffect(() => {
    live.current.redraw?.();
    live.current.wake?.();
  });

  const cityAt = (e: ReactPointerEvent<HTMLCanvasElement>): HomewardCity | null => {
    const s = live.current;
    const rect = e.currentTarget.getBoundingClientRect();
    const k = rect.width ? s.size / rect.width : 1;
    const mx = (e.clientX - rect.left) * k;
    const my = (e.clientY - rect.top) * k;
    const R = s.size * FILL;
    let best: HomewardCity | null = null;
    const reach = e.pointerType === "touch" ? 28 : 16;
    let bestD = reach * reach;
    for (const c of s.cities) {
      const [x, y, z] = rotate(vec(c.lat, c.lon), s.view);
      if (z <= 0) continue;
      const d = (s.size / 2 + x * R - mx) ** 2 + (s.size / 2 - y * R - my) ** 2;
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  };

  const makeHome = (id: string) => {
    if (id === home) return;
    setHome(id);
    onHomeChange?.(id);
  };

  const step = (d: number) => {
    const i = cities.findIndex((c) => c.id === homeCity.id);
    const next = cities[(i + d + cities.length) % cities.length];
    if (next) makeHome(next.id);
  };

  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = live.current;
    s.target = null;
    s.vel = { lon: 0, lat: 0 };
    s.drag = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0, raw: s.view.lat };
    setPressed(true);
    s.wake?.();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = live.current;
    const d = s.drag;
    if (d) {
      const R = s.size * FILL;
      const now = performance.now();
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      const dt = Math.max(8, now - d.t) / 1000;
      const raw = d.raw + dy / R;
      // a finger only spins sideways: vertical movement belongs to the page
      const lat = e.pointerType === "touch" ? s.view.lat : band(raw);
      const cap = (n: number) => Math.max(-6, Math.min(6, n));
      s.vel = { lon: cap(s.vel.lon * 0.5 + (-dx / R / dt) * 0.5), lat: cap(s.vel.lat * 0.5 + ((lat - s.view.lat) / dt) * 0.5) };
      s.view.lon -= dx / R;
      s.view.lat = lat;
      s.drag = { x: e.clientX, y: e.clientY, t: now, m: d.m + Math.abs(dx) + Math.abs(dy), raw };
      if (hover && s.drag.m > 6) setHover(null);
      s.redraw?.();
      return;
    }
    const c = cityAt(e);
    if ((c?.id ?? null) !== hover) setHover(c?.id ?? null);
  };

  const onUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = live.current;
    const d = s.drag;
    if (!d) return;
    s.drag = null;
    setPressed(false);
    if (reduced()) {
      s.vel = { lon: 0, lat: 0 };
      s.view.lat = Math.max(-LAT_LIMIT, Math.min(LAT_LIMIT, s.view.lat));
      s.redraw?.();
    } else if (performance.now() - d.t > 90) s.vel = { lon: 0, lat: 0 };
    s.wake?.();
    if (e.type === "pointercancel" || d.m >= 6) return;
    const c = cityAt(e);
    if (c) makeHome(c.id);
  };

  return (
    <div ref={rootRef} className={[p, className].filter(Boolean).join(" ")}>
      <div ref={wrapRef} className={`${p}-globe`} data-press={pressed ? "" : undefined}>
        <span className={`${p}-disc`} aria-hidden="true" />
        <canvas
          ref={canvasRef}
          className={`${p}-canvas`}
          role="img"
          aria-label={`Globe of ${cities.length} cities`}
          aria-describedby={`${uid}-d`}
          data-hover={hover ? "" : undefined}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => !live.current.drag && setHover(null)}
        />
      </div>
      <div className={`${p}-bar`}>
        <button type="button" className={`${p}-step`} aria-label="Previous city" onClick={() => step(-1)}>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 2.5 4 6l3.5 3.5" /></svg>
        </button>
        <span className={`${p}-pill`} aria-hidden="true">
          <span className={`${p}-mark`} />
          <span key={homeCity.id} className={`${p}-name`}>{homeCity.name}</span>
        </span>
        <button type="button" className={`${p}-step`} aria-label="Next city" onClick={() => step(1)}>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4.5 2.5 8 6 4.5 9.5" /></svg>
        </button>
      </div>
      <ul className={`${p}-list`} aria-label="Cities">
        {cities.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-label={c.name}
              aria-pressed={c.id === home}
              onFocus={() => {
                setHover(c.id);
                turnTo(c, false);
              }}
              onBlur={() => setHover(null)}
              onClick={() => makeHome(c.id)}
            />
          </li>
        ))}
      </ul>
      <span className={`${p}-sr`} aria-live="polite">{said}</span>
      <span id={`${uid}-d`} className={`${p}-sr`}>Every city sends an arc to {homeCity.name}. Pick a city to make it home.</span>
    </div>
  );
}

export default HomewardGlobe;
