// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./ThermalMap.css";
import "../../tokens.css";

const P = "maito-thermal-map-";

export interface ThermalPoint {
  id: string;
  label: string;
  /** Latitude in degrees, 80 to -56. */
  lat: number;
  /** Longitude in degrees, -180 to 180. */
  lon: number;
  value: number;
}

export type ThermalMode = "field" | "spots";

export interface ThermalMapProps {
  /** Regions and their values. Defaults to a set of sample cities. */
  points?: ThermalPoint[];
  /** "field" spreads each region's heat into a glow; "spots" keeps it to a tight spot. */
  mode?: ThermalMode;
  /** Formats every number shown. */
  format?: (n: number) => string;
  /** Called on tap, click, Enter or Space on a region. */
  onSelect?: (point: ThermalPoint) => void;
}

const PITCH = 6, DOT_MIN = 1.5, DOT_MAX = 5;
const LAT_TOP = 80, LAT_SPAN = 136;
const BASE = 0.08, GAMMA = 0.75, LEVELS = 64;
const TWEEN = 600, MORPH = 700;
const WAVE = 720, WAVE_R = 9 * PITCH, LEAD = 0.16;
const RING = 10, POP = 420;
const STIFF = 260, DAMP = 18;
const TAU = Math.PI * 2;

/* World land at 1 degree, from 80 N to 56 S: alternating sea/land runs per row (Natural Earth 1:50m). */
const LAND = "_AVXHveP_AEHCB_AO_AFCFGBDBTC0hL_AOF_AM_BDDEBOBCKH0hEDD_APD_AM6JDCDCBECGBLIxCBiBvFeO_AE9BBNBGBCCNUp_AMHYaXICCf4EGDPBBBCLXm_ALFabbBn3KICEEBFCMVj_AMEMBKmEFNCl2RBDCKDPUh_ALENECBBDBwLGiCVB-BHBLD_A_AMB9BCIFBECbBTNUBJQFFDVNhsJYCCBHGB_AXURZCQDQCIGDDBBKMDBcoROCKFCGB_AgBJBBNzRBDDBCDDJFRWuVPBEBBHCECCB_AnEM3CLBHBFFBEILTxaDBDYD_AqFBDK_AMNGBEJSwUDEFZD_AsAEEF_APBBBBLGDBMMTHbJDJG_A_AOFCHEB_ALBEENNMRJYLDMB_A_AQBR_AKDDCBJIMLUDaMC_A_AfBP_AKICCBBCCBDEQIwMD_A_AhO_AJQHWHvND_A_AKDDBKGNBBRC0QIYDwND_A_AJGKISJBCKtRJDC_AGOF_A-BFFDRVGPtPKBE6CJDCGF_A5RDSWCBDQsPP4ELCBFBBDBB_A1RGRUCXvLQ3EKDBEF_A2SHRRCcwHS1BBEJGH_A1SHSPBhxCWxJJCBCC_A7RHSNBhBCwDXuECEG_A_AJBBNEUzwCXuECGC_A_ANNDV0_AJuCDGC_A_AMBCMCW0_AGBCzDD_A_AOBCLBY18DCEE0_A_ARBCk39FGw_A_ATCBl38GGy_A_AQDBl48BBBB6mCMD_AWEBl4_8fDPE_AXq45BD-OCOFBDJD_AXGBl33EB4RCECMMID_AVGFi32-MGBBDEKNHE_AQJEk429MGBCFCKCGEIF_ANKBn4z_ABKHCEEBFCYD_AFBHLCm4y_ACJICGBDDDYD_ADCCCDMCm4x_ADJQBEDCXF_ABHEKDm5w_ADIOCGCEXE_ACBDDDJDn6u_AHCFKR_AeFEGFn7t_AHBEMNBIBC_AVGEDIn7s_AHSZ_AVGCDHq-n_AITY_AXJGs_l_AIYFDM_AXJCw_k_AIaEICCC_AZIBx_ABCBg_AI_A_AG6_ABCBTBEFD_AI6C_AJ6_ADBBQND_AF9C_AI6_ACDBOOD_AEvBOD_AG7_AECBNPC_ADwCOEBC_8_AFBCMQB_ACyCPDCB-8_AFCCL_ATyCPCDK0BC6_AGCCJ_AT0CVJyCC6_ALIOG92CVJuFB7_ALJHDHE72CVJTEU_AF_ALJGEJE52CUOOFP_AKYByJFEOD12ERPNHNDC_AG_ANQKBDGBBy2DQQMJMDBLB6_APO_AJ3DORKLNND5_ARM_AI4DLUJMOMC6_AXK_AE5DJWHRLLC6_AZJ_AD6CHYGSLLC6_AbH_AD7BEbGSLMD4_AeELB29fFSCBJLBCB3_AfCKF17GCYFTBDGNBBC2_AfDHKBEu_ADZESCEELBCD3_AgDCCCEBKv_ACZDBBRCFBMBDCBB2_AiDBTv_bBCCQCXE1_AkBCUt_eCRCVF1_AnVu8fCSCOCGC2_AnZrKFsuBEDND9_AnasBNqvDCEKF9_Aoa9lyDBDJF-_Amc9k0GHH-_Amd7k2DBBFKFBCCz_Ale7j3FFJCFCB0_AZBKh5i5EFJBBKBBCu_Akk2h6GEHCEIDDBq_Akn0f8GDHCDKDBFn_Akqyd-EGBBCDEDBBDBMk_Akswd_DNEMLGBb_Akuvb_ACCNBSJCDc_Akuvb_AEDZBDKHBY_Altwb_AEHRBGKg_Amswb_AJHBDCCLBBECDf_Amswb_AQBECVDKBT_Anqxc_AtCd_Anpzb_AaBLBl_AonzcIB_ARHFCk_AomzdHC_ARGFDk_AplzdHC_AMDBHFEj_AqkzdFF_ALMEEj_AsizcEG_ALODFhB_AthzaGG_AJYfCB_AugzZHG_AJYi_Ave1XIF_AJbg_Ave1WJF_AFgPBP_Avd3VIG_ADjPBO_Avc4WHF_ADld_Aua7WHF_ACmd_AuY9VJD_ADnc_AuX_SMB_AFnb_AuX_S_ARob_AuX_S_ASoa_AtX_ACR_ASoa_AtW_AEO_AVna_AtW_AEO_AVmb_AtV_AGM_AWmb_AtU_AHL_AYKITb_AtT_AIJ_AZJLRc_AtS_AKD_AeEQBBOd_AsQ_A_A_AFOWCF_AsQ_A_A_AHLYBF_ArR_A_A_AIKYCE_ArQ_A_A_ALCBCbEC_ArM_A_A_AvDD_ArM_A_A_AwCD_ArJ_A_A_AVDYCBBE_ArL_A_A_ATDXDG_AsI_A_A_AWBWEH_ArJ_A_A_AsEI_AqI_A_A_AtEJ_AqI_A_A_AtDK_AqJ_A_A_A5_ApK_A_A_A5_ApJ_A_AKB_Av_AqG_A_A_A8_AqGJC_A_A_Ax_ArG_A_A_A7_AsF_A_A_A7_AtGdB_A_A_Ab_AvD_A_A_A6";

const RUN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const LANDMASK = (() => {
  const bits = new Uint8Array(360 * LAT_SPAN);
  let row = 0, col = 0, on = 0;
  for (const ch of LAND) {
    const n = RUN.indexOf(ch);
    if (on) bits.fill(1, row * 360 + col, row * 360 + col + n);
    col += n; on ^= 1;
    if (col >= 360) { row++; col = 0; on = 0; }
  }
  return bits;
})();

let mq: MediaQueryList | null = null;
const reduced = () => typeof matchMedia === "function" && (mq ??= matchMedia("(prefers-reduced-motion: reduce)")).matches;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - (1 - t) ** 3;
const backOut = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
const NF = new Intl.NumberFormat("en-US");
const formatDefault = (n: number) => NF.format(Math.round(n));

interface Rect { x: number; y: number; w: number; h: number }

const isLand = (x: number, y: number, m: Rect) => {
  if (x < m.x || x > m.x + m.w || y < m.y || y > m.y + m.h) return false;
  let hits = 0;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const c = Math.floor(((x + ((a - 1.5) / 4) * PITCH - m.x) / m.w) * 360);
    const r = Math.floor(((y + ((b - 1.5) / 4) * PITCH - m.y) / m.h) * LAT_SPAN);
    if (c >= 0 && c < 360 && r >= 0 && r < LAT_SPAN) hits += LANDMASK[r * 360 + c];
  }
  return hits >= 5;
};

interface Active { point: ThermalPoint; value: number; x: number; y: number }

interface Tracked {
  id: string; from: number; to: number; t0: number; sx: number; sy: number;
  /** Selection spring: position and velocity. */
  g: number; gv: number;
  src: ThermalPoint; lat: number; lon: number;
}

/* The field keeps the drawing state (values, mode, selection, waves) and paints the canvas.
   Its frame loop runs only while something is moving. */
function createField(canvas: HTMLCanvasElement, onActive: (a: Active | null) => void) {
  const ctx = canvas.getContext("2d")!;
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const S: any = {
    laid: false, grid: "", w: 0, h: 0, map: null, cols: 0, rows: 0, ox: 0, oy: 0,
    x: null, y: null, delay: null, landAt: null, land: new Int32Array(0), igniteEnd: 0,
    heat: null, F: null, lvl: null, rad: null, ord: null,
    cnt: new Int32Array(LEVELS + 1), pos: new Int32Array(LEVELS + 1),
    lut: [] as string[], aurora: [] as string[],
    pts: new Map<string, Tracked>(), list: [] as Tracked[], morph: { from: 0, to: 0, t0: -Infinity },
    waves: [] as { x: number; y: number; t0: number; sign: number }[],
    active: null as string | null, pressed: false,
    born: null as number | null, visible: false, raf: 0, dirty: true, settle: 0, last: 0,
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  /* The palette comes from the piece's own tokens, so a themed page recolors the dots. */
  function readPalette() {
    const cs = getComputedStyle(canvas);
    /* paint each token on one pixel and read it back: works for hex, oklch and color-mix() alike */
    const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (name: string, fallback: string) => {
      const g = px ?? ctx;
      g.fillStyle = fallback;
      g.fillStyle = cs.getPropertyValue(name).trim() || fallback;
      if (!px) {
        const s = String(g.fillStyle), n = parseInt((/^#[0-9a-f]{6}$/i.test(s) ? s : fallback).slice(1), 16);
        return [n >> 16, (n >> 8) & 255, n & 255];
      }
      px.clearRect(0, 0, 1, 1); px.fillRect(0, 0, 1, 1);
      const d = px.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    const css = (c: number[]) => `rgb(${c.map(Math.round).join()})`;
    const bg = rgb("--tm-bg", "#ffffff"), ink2 = rgb("--tm-ink-2", "#6b6b6b");
    const haze = rgb("--tm-haze", "#cecece"), orchid = rgb("--tm-orchid", "#111111");
    const accent = rgb("--tm-accent", "#111111"), indigo = rgb("--tm-indigo", "#111111");
    const stops = [bg.map((v, i) => v + (ink2[i] - v) * 0.3), haze, orchid, accent, indigo];
    S.lut = Array.from({ length: LEVELS }, (_, i) => {
      const t = (i / (LEVELS - 1)) * 4, k = Math.min(3, Math.floor(t)), f = t - k;
      return css(stops[k].map((v, j) => v + (stops[k + 1][j] - v) * f));
    });
    S.aurora = [bg, haze, orchid, indigo].map(css);
  }

  const valueAt = (p: Tracked, now: number) => (reduced() ? p.to : p.from + (p.to - p.from) * ease(clamp((now - p.t0) / TWEEN, 0, 1)));
  const morphAt = (now: number) => S.morph.from + (S.morph.to - S.morph.from) * ease(clamp((now - S.morph.t0) / MORPH, 0, 1));
  const sigmaAt = (now: number) => {
    const fieldSigma = Math.max(2.2 * PITCH, 0.03 * S.map.w), spots = 0.8 * PITCH;
    return fieldSigma + (spots - fieldSigma) * morphAt(now);
  };

  function snap(p: Tracked) {
    const m: Rect = S.map;
    const px = m.x + ((p.lon + 180) / 360) * m.w, py = m.y + ((LAT_TOP - p.lat) / LAT_SPAN) * m.h;
    const ci = Math.round((px - S.ox) / PITCH), cj = Math.round((py - S.oy) / PITCH);
    let best = -1, bd = Infinity;
    for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) {
      if (i < 0 || j < 0 || i >= S.cols || j >= S.rows) continue;
      const k = j * S.cols + i;
      if (S.landAt[k] < 0) continue;
      const d = (S.x[k] - px) ** 2 + (S.y[k] - py) ** 2;
      if (d < bd) { bd = d; best = k; }
    }
    if (best < 0) best = clamp(cj, 0, S.rows - 1) * S.cols + clamp(ci, 0, S.cols - 1);
    p.sx = S.x[best]; p.sy = S.y[best];
  }

  function computeHeat(now: number) {
    const sig = sigmaAt(now), s2 = 2 * sig * sig, cut = 9 * sig * sig;
    const vals = S.list.map((p: Tracked) => valueAt(p, now));
    let max = 0;
    for (let q = 0; q < S.land.length; q++) {
      const k = S.land[q], x = S.x[k], y = S.y[k];
      let f = 0;
      for (let i = 0; i < S.list.length; i++) {
        const p = S.list[i], dx = x - p.sx, dy = y - p.sy, d2 = dx * dx + dy * dy;
        if (d2 < cut) f += vals[i] * Math.exp(-d2 / s2);
      }
      S.F[q] = f;
      if (f > max) max = f;
    }
    for (let q = 0; q < S.land.length; q++) S.heat[q] = BASE + (1 - BASE) * (max > 0 ? (S.F[q] / max) ** GAMMA : 0);
  }

  /* Paints one frame and reports whether anything is still moving. */
  function draw(now: number) {
    ctx.clearRect(0, 0, S.w, S.h);
    const still = reduced();
    const life = still ? Infinity : now - S.born;
    const igniting = life < S.igniteEnd;
    const dt = Math.min(0.032, Math.max(0, (now - S.last) / 1000));
    S.last = now;
    if (S.dirty || now < S.settle) { computeHeat(now); S.dirty = !still && now < S.settle; }
    S.waves = still ? [] : S.waves.filter((wv: { t0: number }) => now - wv.t0 < WAVE);

    /* selection springs: each region eases toward its target from wherever it is */
    let moving = false;
    for (const p of S.list as Tracked[]) {
      const target = p.id === S.active ? (S.pressed ? 0.45 : 1) : 0;
      if (!still) {
        p.gv += (STIFF * (target - p.g) - DAMP * p.gv) * dt;
        p.g += p.gv * dt;
      }
      if (still || (Math.abs(target - p.g) < 0.002 && Math.abs(p.gv) < 0.02)) { p.g = target; p.gv = 0; }
      else moving = true;
    }

    const L = S.land.length;
    for (let q = 0; q < L; q++) {
      const k = S.land[q], x = S.x[k], y = S.y[k];
      let v = S.heat[q], s = 1;
      for (const wv of S.waves) {
        const dist = Math.hypot(x - wv.x, y - wv.y);
        if (dist > WAVE_R + 4 * PITCH) continue;
        const e = (now - wv.t0) / WAVE;
        if (e < LEAD) {
          /* anticipation: the dots around the region draw in before the ring leaves */
          const dip = Math.sin((Math.PI * e) / LEAD) * Math.exp(-((dist / (2 * PITCH)) ** 2));
          v -= 0.1 * dip; s -= 0.35 * dip;
        } else {
          const m = (e - LEAD) / (1 - LEAD), d = dist - WAVE_R * ease(m);
          const ring = (1 - m) * Math.exp(-((d / (1.2 * PITCH)) ** 2));
          v += wv.sign * 0.16 * ring; s += 0.4 * ring;
        }
      }
      if (igniting) {
        const e = life - S.delay[k];
        s = e <= 0 ? 0 : s * backOut(Math.min(1, e / POP));
      }
      v = clamp(v, 0, 1);
      S.lvl[q] = Math.round(v * (LEVELS - 1));
      S.rad[q] = Math.max(0, ((DOT_MIN + (DOT_MAX - DOT_MIN) * v) / 2) * s);
    }

    /* one path per heat level */
    const { cnt, pos, ord } = S;
    cnt.fill(0);
    for (let q = 0; q < L; q++) cnt[S.lvl[q] + 1]++;
    for (let l = 1; l <= LEVELS; l++) cnt[l] += cnt[l - 1];
    pos.set(cnt);
    for (let q = 0; q < L; q++) ord[pos[S.lvl[q]]++] = q;
    for (let l = 0, i = 0; l < LEVELS; l++) {
      const end = cnt[l + 1];
      if (i === end) continue;
      ctx.fillStyle = S.lut[l];
      ctx.beginPath();
      for (; i < end; i++) {
        const q = ord[i], k = S.land[q], r = S.rad[q];
        ctx.moveTo(S.x[k] + r, S.y[k]);
        ctx.arc(S.x[k], S.y[k], r, 0, TAU);
      }
      ctx.fill();
    }

    /* the selected region: an aurora bead that springs up over its dot */
    for (const p of S.list as Tracked[]) {
      if (p.g < 0.01) continue;
      const r = Math.max(0, DOT_MAX / 2 + 3.4 * p.g);
      const grad = ctx.createRadialGradient(p.sx - r * 0.3, p.sy - r * 0.35, 0, p.sx, p.sy, r);
      grad.addColorStop(0, S.aurora[0]); grad.addColorStop(0.35, S.aurora[1]);
      grad.addColorStop(0.72, S.aurora[2]); grad.addColorStop(1, S.aurora[3]);
      ctx.globalAlpha = clamp(p.g * 2, 0, 1);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    return !still && (igniting || S.dirty || S.waves.length > 0 || moving);
  }

  function tick(now: number) {
    S.raf = 0;
    if (!S.laid) return;
    if (S.born == null) S.born = now;
    if (draw(now)) request();
  }
  function request() {
    if (!S.raf && S.visible) S.raf = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(S.raf); S.raf = 0; }

  function emitActive() {
    const p: Tracked | undefined = S.active && S.pts.get(S.active);
    if (!p || !S.laid) return onActive(null);
    onActive({ point: p.src, value: p.to, x: p.sx, y: p.sy });
  }
  function select(id: string | null) {
    if (S.active === id) return;
    S.active = id;
    const p: Tracked | undefined = id && S.pts.get(id);
    if (p && S.born != null && !reduced()) S.waves.push({ x: p.sx, y: p.sy, t0: performance.now(), sign: 1 });
    emitActive();
    request();
  }

  function buildGrid(w: number, h: number, dpr: number, map: Rect) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readPalette();
    const cols = Math.max(1, Math.floor(w / PITCH) - 1), rows = Math.max(1, Math.floor(h / PITCH) - 1), n = cols * rows;
    const ox = (w - (cols - 1) * PITCH) / 2, oy = (h - (rows - 1) * PITCH) / 2;
    Object.assign(S, {
      w, h, map, cols, rows, ox, oy,
      x: new Float32Array(n), y: new Float32Array(n), delay: new Float32Array(n), landAt: new Int32Array(n),
    });
    const land: number[] = [];
    let maxDelay = 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, x = ox + i * PITCH, y = oy + j * PITCH;
      S.x[k] = x; S.y[k] = y;
      if (isLand(x, y, map)) {
        S.landAt[k] = land.length; land.push(k);
        S.delay[k] = Math.round(Math.hypot(x - w / 2, y - h / 2) / PITCH) * RING;
        maxDelay = Math.max(maxDelay, S.delay[k]);
      } else S.landAt[k] = -1;
    }
    const L = land.length;
    Object.assign(S, {
      land: Int32Array.from(land), igniteEnd: maxDelay + POP,
      heat: new Float32Array(L), F: new Float32Array(L), lvl: new Uint8Array(L),
      rad: new Float32Array(L), ord: new Int32Array(L),
      laid: true, dirty: true,
    });
    S.list.forEach(snap);
  }

  return {
    /* Resizing the canvas clears it, so it is redrawn at once to avoid an empty frame. */
    layout(w: number, h: number, map: Rect) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const grid = [w, h, dpr, map.x, map.y, map.w, map.h].join();
      if (grid === S.grid) return;
      buildGrid(w, h, dpr, map);
      S.grid = grid;
      emitActive();
      if (S.born != null) draw(performance.now());
      request();
    },

    setPoints(points: ThermalPoint[]) {
      const now = performance.now(), live = S.born != null && !reduced(), seen = new Set<string>();
      for (const src of points) {
        seen.add(src.id);
        let p: Tracked | undefined = S.pts.get(src.id);
        if (!p) {
          p = { id: src.id, from: live ? 0 : src.value, to: src.value, t0: live ? now : -Infinity, sx: 0, sy: 0, g: 0, gv: 0, src, lat: src.lat, lon: src.lon };
          S.pts.set(src.id, p);
        } else if (src.value !== p.to) {
          const shown = valueAt(p, now);
          if (live) S.waves.push({ x: p.sx, y: p.sy, t0: now, sign: Math.sign(src.value - shown) });
          Object.assign(p, { from: shown, to: src.value, t0: now });
        }
        Object.assign(p, { src, lat: src.lat, lon: src.lon });
      }
      for (const id of [...S.pts.keys()]) if (!seen.has(id)) S.pts.delete(id);
      if (S.active && !S.pts.has(S.active)) S.active = null;
      S.list = [...S.pts.values()];
      if (S.laid) S.list.forEach(snap);
      S.settle = Math.max(S.settle, now + TWEEN);
      S.dirty = true;
      emitActive();
      request();
    },

    setMode(mode: ThermalMode) {
      const now = performance.now(), to = mode === "spots" ? 1 : 0;
      if (S.morph.to === to) return;
      const instant = S.born == null || reduced();
      S.morph = { from: instant ? to : morphAt(now), to, t0: instant ? -Infinity : now };
      S.settle = Math.max(S.settle, now + MORPH);
      S.dirty = true;
      request();
    },

    setVisible(v: boolean) {
      S.visible = v;
      if (v) request(); else stop();
    },

    hover(px: number | null, py?: number) {
      if (px == null || py == null || !S.laid) return select(null);
      /* at least a 44px target around each region, the nearest one wins */
      const reach = Math.max(22, 1.2 * sigmaAt(performance.now()));
      let best: Tracked | null = null, bd = reach * reach;
      for (const p of S.list as Tracked[]) {
        const d = (px - p.sx) ** 2 + (py - p.sy) ** 2;
        if (d < bd) { bd = d; best = p; }
      }
      select(best ? best.id : null);
    },

    /* Press pulls the bead in; release lets the spring throw it back out. */
    press(on: boolean) {
      if (S.pressed === on) return;
      S.pressed = on;
      request();
    },

    step(dx: number, dy: number) {
      const cur: Tracked | null = S.active && S.pts.get(S.active);
      if (!cur) {
        const hottest = (S.list as Tracked[]).reduce<Tracked | null>((a, b) => (!a || b.to > a.to ? b : a), null);
        if (hottest) select(hottest.id);
        return;
      }
      let best: Tracked | null = null, bs = Infinity;
      for (const p of S.list as Tracked[]) {
        const vx = p.sx - cur.sx, vy = p.sy - cur.sy, along = vx * dx + vy * dy;
        if (p === cur || along <= 0) continue;
        const score = along + 2 * Math.abs(vx * dy - vy * dx);
        if (score < bs) { bs = score; best = p; }
      }
      if (best) select(best.id);
    },

    select,
    activePoint: (): ThermalPoint | null => (S.active && S.pts.get(S.active)?.src) || null,
    destroy: stop,
  };
}

type Field = ReturnType<typeof createField>;

/* Sample data (simulated) */
export const SAMPLE_CITIES: ThermalPoint[] = [
  { id: "mex", label: "Mexico City", lat: 19.43, lon: -99.13, value: 1840 },
  { id: "nyc", label: "New York", lat: 40.71, lon: -74.0, value: 1520 },
  { id: "sp", label: "São Paulo", lat: -23.55, lon: -46.63, value: 1260 },
  { id: "lon", label: "London", lat: 51.51, lon: -0.13, value: 1110 },
  { id: "sf", label: "San Francisco", lat: 37.77, lon: -122.42, value: 980 },
  { id: "bom", label: "Mumbai", lat: 19.08, lon: 72.88, value: 920 },
  { id: "mad", label: "Madrid", lat: 40.42, lon: -3.7, value: 880 },
  { id: "tyo", label: "Tokyo", lat: 35.68, lon: 139.69, value: 830 },
  { id: "ber", label: "Berlin", lat: 52.52, lon: 13.4, value: 640 },
  { id: "bog", label: "Bogotá", lat: 4.71, lon: -74.07, value: 610 },
  { id: "bue", label: "Buenos Aires", lat: -34.6, lon: -58.38, value: 540 },
  { id: "syd", label: "Sydney", lat: -33.87, lon: 151.21, value: 470 },
  { id: "sin", label: "Singapore", lat: 1.35, lon: 103.82, value: 450 },
  { id: "tor", label: "Toronto", lat: 43.65, lon: -79.38, value: 420 },
  { id: "sel", label: "Seoul", lat: 37.57, lon: 126.98, value: 410 },
  { id: "jak", label: "Jakarta", lat: -6.2, lon: 106.85, value: 380 },
  { id: "ist", label: "Istanbul", lat: 41.01, lon: 28.98, value: 360 },
  { id: "lag", label: "Lagos", lat: 6.52, lon: 3.38, value: 310 },
  { id: "lim", label: "Lima", lat: -12.05, lon: -77.04, value: 290 },
  { id: "cai", label: "Cairo", lat: 30.04, lon: 31.24, value: 260 },
  { id: "dxb", label: "Dubai", lat: 25.2, lon: 55.27, value: 240 },
  { id: "jnb", label: "Johannesburg", lat: -26.2, lon: 28.05, value: 220 },
  { id: "nbo", label: "Nairobi", lat: -1.29, lon: 36.82, value: 170 },
];

export function ThermalMap({ points = SAMPLE_CITIES, mode = "field", format = formatDefault, onSelect }: ThermalMapProps) {
  const uid = "tm" + useId().replace(/[^A-Za-z0-9_-]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; on: boolean } | null>(null);
  const numRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const fieldRef = useRef<Field | null>(null);
  const props = useRef({ points, format, onSelect });
  props.current = { points, format, onSelect };

  useLayoutEffect(() => {
    const root = rootRef.current!, map = mapRef.current!, num = numRef.current!, rail = railRef.current!;
    let shown = 0, raf = 0, ready = false;

    /* The readout sits above the map, where a finger never covers it. With no region it shows the total. */
    const showReadout = (a: Active | null) => {
      const prev = map.getAttribute("aria-activedescendant");
      if (prev) document.getElementById(prev)?.removeAttribute("aria-selected");
      rail.querySelector("[data-on]")?.removeAttribute("data-on");
      const { points, format: f } = props.current;
      if (a) {
        const optId = `${uid}-${a.point.id}`;
        map.setAttribute("aria-activedescendant", optId);
        document.getElementById(optId)?.setAttribute("aria-selected", "true");
        rail.querySelector(`[data-id="${a.point.id}"]`)?.setAttribute("data-on", "");
      } else map.removeAttribute("aria-activedescendant");
      nameRef.current!.textContent = a ? a.point.label : "Total";

      /* the value rolls from the number on screen to the new one */
      cancelAnimationFrame(raf);
      const from = shown, to = a ? a.value : points.reduce((n, p) => n + p.value, 0), t0 = performance.now();
      if (!ready || from === to || reduced()) { ready = true; shown = to; num.textContent = f(to); return; }
      const roll = (now: number) => {
        const k = ease(clamp((now - t0) / 180, 0, 1));
        shown = from + (to - from) * k;
        num.textContent = f(shown);
        if (k < 1) raf = requestAnimationFrame(roll);
      };
      raf = requestAnimationFrame(roll);
    };

    const field = createField(canvasRef.current!, showReadout);
    fieldRef.current = field;

    const measure = () => field.layout(root.clientWidth, root.clientHeight, { x: map.offsetLeft, y: map.offsetTop, w: map.offsetWidth, h: map.offsetHeight });
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    const io = new IntersectionObserver(([e]) => field.setVisible(e.isIntersecting));
    io.observe(root);
    /* a tap outside closes the selection; a scroll does not fire click */
    const outside = (e: MouseEvent) => { if (!root.contains(e.target as Node)) field.select(null); };
    document.addEventListener("click", outside);
    return () => { document.removeEventListener("click", outside); ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); field.destroy(); fieldRef.current = null; };
  }, [uid]);

  useEffect(() => { fieldRef.current?.setPoints(points); }, [points]);
  useEffect(() => { fieldRef.current?.setMode(mode); }, [mode]);

  const sorted = [...points].sort((a, b) => b.value - a.value);
  const top = Math.max(1, sorted[0]?.value ?? 1);
  const choose = () => {
    const p = fieldRef.current?.activePoint();
    if (!p) return;
    if (liveRef.current) liveRef.current.textContent = `${p.label} selected`;
    props.current.onSelect?.(p);
  };
  /* tap or slide sideways; a vertical swipe stays with the page */
  const pickMap = (x: number, y: number) => {
    const r = rootRef.current!.getBoundingClientRect();
    fieldRef.current?.hover(x - r.left, y - r.top);
  };
  const pickRail = (x: number) => {
    const r = railRef.current!.getBoundingClientRect();
    const bar = railRef.current!.children[clamp(Math.floor(((x - r.left) / r.width) * sorted.length), 0, sorted.length - 1)];
    if (bar) fieldRef.current?.select(bar.getAttribute("data-id"));
  };
  const gesture = (pick: (x: number, y: number) => void) => ({
    onPointerDown: (e: PointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY, on: false };
      fieldRef.current?.press(true);
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const s = start.current;
      if (!s) return;
      const dx = Math.abs(e.clientX - s.x), dy = Math.abs(e.clientY - s.y);
      if (!s.on && dx > 8 && dx > dy) { s.on = true; e.currentTarget.setPointerCapture(e.pointerId); }
      if (s.on) pick(e.clientX, e.clientY);
    },
    onPointerUp: () => { start.current = null; fieldRef.current?.press(false); },
    onPointerCancel: () => { start.current = null; fieldRef.current?.press(false); },
    onClick: (e: { clientX: number; clientY: number }) => { pick(e.clientX, e.clientY); choose(); },
  });
  const mapGesture = gesture(pickMap);
  const onKeyDown = (e: KeyboardEvent) => {
    const field = fieldRef.current;
    if (!field) return;
    const dirs: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const dir = dirs[e.key];
    if (dir) { e.preventDefault(); field.step(dir[0], dir[1]); }
    else if (e.key === "Escape" && field.activePoint()) { e.preventDefault(); field.select(null); }
    else if ((e.key === "Enter" || e.key === " ") && field.activePoint()) {
      e.preventDefault();
      field.press(true);
      if (!e.repeat) choose();
    }
  };

  return (
    <div className={P + "root"} ref={rootRef}>
      <canvas className={P + "field"} ref={canvasRef} aria-hidden="true" />
      <div className={P + "readout"} aria-hidden="true">
        <b className={P + "value"} ref={numRef} /><span className={P + "label"} ref={nameRef} />
      </div>
      <div
        className={P + "map"} ref={mapRef} role="listbox" tabIndex={0} aria-label="Regions by value"
        {...mapGesture}
        onPointerMove={e => { if (e.pointerType === "mouse") pickMap(e.clientX, e.clientY); else mapGesture.onPointerMove(e); }}
        onPointerLeave={e => { if (e.pointerType === "mouse") { fieldRef.current?.press(false); fieldRef.current?.hover(null); } }}
        onKeyDown={onKeyDown}
        onKeyUp={() => fieldRef.current?.press(false)}
        onFocus={e => { if (e.currentTarget.matches(":focus-visible")) fieldRef.current?.step(0, 0); }}
        onBlur={() => { fieldRef.current?.press(false); fieldRef.current?.select(null); }}
      >
        {sorted.map(p => (
          <div key={p.id} id={`${uid}-${p.id}`} role="option" aria-selected="false" className={P + "sr"}>{`${p.label}: ${format(p.value)}`}</div>
        ))}
      </div>
      <div className={P + "rail"} ref={railRef} aria-hidden="true" {...gesture(pickRail)}>
        {sorted.map(p => (
          <span key={p.id} data-id={p.id} className={P + "bar"} style={{ "--tm-h": p.value / top } as CSSProperties} />
        ))}
      </div>
      <p className={P + "sr"} ref={liveRef} aria-live="polite" />
    </div>
  );
}

export default ThermalMap;
