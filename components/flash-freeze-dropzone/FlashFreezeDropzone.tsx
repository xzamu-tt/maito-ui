// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./FlashFreezeDropzone.css";
import "../../tokens.css";

export interface FlashFreezeDropzoneProps {
  /** Increment to upload a sample file. */
  add?: number;
  className?: string;
  /** File names used by the sample uploads. */
  files?: string[];
}

const P = "maito-flash-freeze-dropzone";
const BRACKETS = ["M36 11.5H54.5A7 7 0 0 1 61.5 18.5V36", "M61.5 36V53.5A7 7 0 0 1 54.5 60.5H36", "M36 60.5H17.5A7 7 0 0 1 10.5 53.5V36", "M10.5 36V18.5A7 7 0 0 1 17.5 11.5H36"];
const RECT_PATH = "M17.5 11.5H54.5A7 7 0 0 1 61.5 18.5V53.5A7 7 0 0 1 54.5 60.5H17.5A7 7 0 0 1 10.5 53.5V18.5A7 7 0 0 1 17.5 11.5Z";
export const DEFAULT_FILES = ["brief.pdf", "moodboard.png", "teaser.mp4", "voice-note.m4a"];
const SPRING = "cubic-bezier(.34,1.56,.64,1)", OUT = "cubic-bezier(.22,1,.36,1)";

/* ---- geometry: a liquid blob that firms up into a rounded square ---- */
const N = 44, CX = 36, CY = 36, HA = 25.5, HB = 24.5, RC = 7;
function rectRadius(c: number, s: number) {
  const ac = Math.abs(c), as = Math.abs(s);
  let t = Math.min(ac > 1e-6 ? HA / ac : 1e9, as > 1e-6 ? HB / as : 1e9);
  if (t * ac > HA - RC && t * as > HB - RC) {
    const kx = HA - RC, ky = HB - RC, dc = ac * kx + as * ky;
    t = dc + Math.sqrt(dc * dc - (kx * kx + ky * ky) + RC * RC);
  }
  return t;
}
const RECT_R = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return rectRadius(Math.cos(a), Math.sin(a)); });
function smooth(pts: number[][]) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(2)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(2)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d + "Z";
}
function blobPath(f: number, solidity: number, t: number, bulgeA: number, bulge: number) {
  const pts: number[][] = [], solid = Math.min(1, solidity), k = 1 - (1 - solid) * (1 - solid);
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2;
    let rb = 25 * (1 + f * (.06 * Math.sin(3 * a + 1.7 * t + 2) + .045 * Math.sin(5 * a - 1.1 * t + 4) + .03 * Math.sin(2 * a + .8 * t)));
    if (bulge) rb += bulge * Math.max(0, Math.cos(a - bulgeA)) ** 4;
    const r = rb + (RECT_R[i] - rb) * k;
    pts.push([CX + r * Math.cos(a), CY + r * Math.sin(a) * (1 - .1 * f) + 2.5 * f]);
  }
  return smooth(pts);
}
const BLOB_REST = blobPath(1, 0, 0, 0, 0);

type Phase = "idle" | "liquid" | "frozen";

export function FlashFreezeDropzone({ add = 0, className, files = DEFAULT_FILES }: FlashFreezeDropzoneProps) {
  const uid = useId().replace(/:/g, "");
  const [phase, setPhase] = useState<Phase>("idle");
  const [over, setOver] = useState(false);
  const zoneRef = useRef<HTMLButtonElement>(null);
  const api = useRef<{ sample: () => void; clear: () => void } | null>(null);

  useEffect(() => {
    const zone = zoneRef.current!;
    const q = <T extends Element>(k: string) => zone.parentElement!.querySelector(`[data-k="${k}"]`) as T;
    const body = q<HTMLSpanElement>("body"), core = q<SVGPathElement>("core"), pct = q<SVGTextElement>("pct"), sheen = q<SVGRectElement>("sheen");
    const picker = q<HTMLInputElement>("picker"), live = q<HTMLSpanElement>("live");
    const brk = [...zone.querySelectorAll<SVGPathElement>(`.${P}-brk`)], shards = [...zone.querySelectorAll<SVGRectElement>(`.${P}-shard`)];
    const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const announce = (m: string) => { live.textContent = ""; requestAnimationFrame(() => { live.textContent = m; }); };
    let state: Phase = "idle", name = "", p = 0, pd = 0, t = 0, rate = .5, bulge = 0, bulgeA = -Math.PI / 2, hover = false, lastPct = -1;
    let raf = 0, last = 0, timer = 0, sampleI = 0;

    const draw = (liquid: number, b: number) => {
      core.setAttribute("d", pd >= 1 ? RECT_PATH : blobPath(liquid, pd, t, bulgeA, b));
      const sw = pd <= .001 ? 0 : 4 * Math.min(1, .35 + pd);
      brk.forEach(el => {
        el.setAttribute("stroke-dasharray", `${pd.toFixed(4)} 2`);
        el.setAttribute("stroke-dashoffset", (pd / 2 - .5).toFixed(4));
        el.setAttribute("stroke-width", sw.toFixed(2));
      });
      const n = Math.round(pd * 100);
      if (n !== lastPct) { lastPct = n; pct.textContent = n + "%"; }
    };
    const freeze = (still: boolean) => {
      state = "frozen"; p = 1; pd = 1; draw(0, 0); setPhase("frozen");
      announce(name + " uploaded");
      if (still) return;
      /* signature: brace inward, flash outward, settle */
      body.animate([
        { transform: "scale(1)", easing: OUT },
        { transform: "scale(.92)", offset: .2, easing: OUT },
        { transform: "scale(1.1)", offset: .5, easing: "ease-in-out" },
        { transform: "scale(1)" },
      ], { duration: 640 });
      sheen.animate([{ transform: "translateX(-40px) skewX(-20deg)", opacity: .9 }, { transform: "translateX(84px) skewX(-20deg)", opacity: .9 }], { duration: 520, delay: 150, easing: OUT });
      shards.forEach((s, i) => {
        const a = i / shards.length * Math.PI * 2 + .4, r = 30 + (i % 3) * 6;
        s.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) rotate(${90 + i * 40}deg)`, opacity: 0 }], { duration: 620, delay: 130 + i * 25, easing: OUT });
      });
    };
    /* loop: runs only while the shape is uploading or still easing */
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
      t += dt;
      if (state === "liquid") p = Math.min(1, p + rate * dt);
      pd += (p - pd) * Math.min(1, dt * 7);
      if (state === "liquid" && p >= 1 && pd > .985) { freeze(false); last = 0; return; }
      const want = hover && state === "liquid" ? 7 : 0;
      bulge += (want - bulge) * Math.min(1, dt * 10);
      draw((1 - pd) * (want ? 1.8 : 1), bulge * (1 - pd));
      if (state === "liquid" || Math.abs(p - pd) > .002 || Math.abs(want - bulge) > .05) kick(); else last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    /* a new file melts whatever is there and continues from the current shape */
    const start = (file: string, speed: number) => {
      name = file; p = 0; rate = speed; state = "liquid";
      if (reduced()) { freeze(true); return; }
      setPhase("liquid"); kick();
    };
    const clear = () => {
      if (state === "idle") return;
      state = "idle"; p = 0; setPhase("idle"); announce(name + " removed");
      if (reduced()) { pd = 0; draw(1, 0); } else kick();
    };
    const fromFile = (f?: File) => { if (f) start(f.name, Math.min(.7, Math.max(.25, 2.2e6 / (f.size + 2e6) * .6))); };

    let depth = 0;
    const hasFiles = (e: DragEvent) => !!e.dataTransfer && [...e.dataTransfer.types].includes("Files");
    const onEnter = (e: DragEvent) => { if (hasFiles(e)) { depth++; setOver(true); } };
    const onLeave = () => { depth = Math.max(0, depth - 1); if (!depth) setOver(false); };
    const onOver = (e: DragEvent) => { if (hasFiles(e)) e.preventDefault(); };
    const onDrop = (e: DragEvent) => { if (!hasFiles(e)) return; e.preventDefault(); depth = 0; setOver(false); fromFile(e.dataTransfer?.files[0]); };
    const onPick = () => { fromFile(picker.files?.[0]); picker.value = ""; };
    const onClick = () => picker.click();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); clear(); } };
    const onMove = (e: PointerEvent) => { const r = body.getBoundingClientRect(); bulgeA = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    const onIn = (e: PointerEvent) => { if (e.pointerType !== "touch") { hover = true; kick(); } };
    const onOut = () => { hover = false; kick(); };
    zone.addEventListener("dragenter", onEnter); zone.addEventListener("dragleave", onLeave);
    zone.addEventListener("dragover", onOver); zone.addEventListener("drop", onDrop);
    zone.addEventListener("click", onClick); zone.addEventListener("keydown", onKey);
    zone.addEventListener("pointermove", onMove); zone.addEventListener("pointerenter", onIn); zone.addEventListener("pointerleave", onOut);
    picker.addEventListener("change", onPick);

    api.current = { sample: () => start(files[sampleI++ % files.length], .5), clear };
    timer = window.setTimeout(() => api.current?.sample(), 300);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(timer); api.current = null;
      zone.removeEventListener("dragenter", onEnter); zone.removeEventListener("dragleave", onLeave);
      zone.removeEventListener("dragover", onOver); zone.removeEventListener("drop", onDrop);
      zone.removeEventListener("click", onClick); zone.removeEventListener("keydown", onKey);
      zone.removeEventListener("pointermove", onMove); zone.removeEventListener("pointerenter", onIn); zone.removeEventListener("pointerleave", onOut);
      picker.removeEventListener("change", onPick);
    };
  }, []);

  const prevAdd = useRef(add);
  useEffect(() => { if (add !== prevAdd.current) { prevAdd.current = add; api.current?.sample(); } }, [add]);

  return (
    <div className={[P, className].filter(Boolean).join(" ")}>
      <button ref={zoneRef} type="button" aria-label="Upload a file"
        className={`${P}-zone ${P}-${phase}${over ? ` ${P}-over` : ""}`}>
        <span className={`${P}-body`} data-k="body">
          <svg className={`${P}-svg`} viewBox="0 0 72 72" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-a`} x1="10" y1="11" x2="62" y2="61" gradientUnits="userSpaceOnUse">
                <stop offset="0" className={`${P}-s0`} /><stop offset=".16" className={`${P}-s1`} />
                <stop offset=".52" className={`${P}-s2`} /><stop offset="1" className={`${P}-s3`} />
              </linearGradient>
              <clipPath id={`${uid}-c`}><path d={RECT_PATH} /></clipPath>
            </defs>
            <path className={`${P}-mold`} d={RECT_PATH} />
            <path className={`${P}-arrow`} d="M36 46V27M28 34.5 36 26.5 44 34.5" />
            <g className={`${P}-mass`}>
              <path className={`${P}-core`} data-k="core" d={BLOB_REST} />
              <path className={`${P}-aurora`} d={RECT_PATH} fill={`url(#${uid}-a)`} />
              <g clipPath={`url(#${uid}-c)`}><rect className={`${P}-sheen`} data-k="sheen" x="0" y="0" width="14" height="72" /></g>
              {BRACKETS.map((d, i) => <path key={i} className={`${P}-brk`} d={d} pathLength={1} strokeDasharray="0 2" strokeWidth={0} />)}
              <text className={`${P}-pct`} data-k="pct" x="36" y="36.5">0%</text>
              <path className={`${P}-check`} d="M27.5 36.5 33.5 42.5 45 30" />
              {[0, 1, 2, 3, 4, 5, 6].map(i => <rect key={i} className={`${P}-shard ${P}-sh${i % 2}`} x="34.5" y="34.5" width="3" height="3" rx="1" />)}
            </g>
          </svg>
        </span>
      </button>
      {phase !== "idle" && (
        <button type="button" className={`${P}-remove`} aria-label="Remove file"
          onClick={() => { api.current?.clear(); zoneRef.current?.focus({ preventScroll: true }); }}>
          <svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13" /><path d="M10 10l8 8M18 10l-8 8" /></svg>
        </button>
      )}
      <input type="file" data-k="picker" hidden tabIndex={-1} />
      <span className={`${P}-sr`} data-k="live" aria-live="polite" />
    </div>
  );
}
