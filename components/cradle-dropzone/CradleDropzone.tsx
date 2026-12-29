// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent, type PointerEvent } from "react";
import "./CradleDropzone.css";
import "../../tokens.css";

/* A dropzone whose core reaches for the dragged file, catches it, fills while it uploads and confirms. */

export type CradleFileSource = { name: string; size: number; type?: string };
export type CradleFile = { id: string; name: string; size: number; status: "uploading" | "ready" | "rejected" };

export type CradleDropzoneProps = {
  /** Dropzone size. */
  size?: "md" | "sm";
  /** Files accepted at most. */
  maxFiles?: number;
  /** Largest file in MB. */
  maxMb?: number;
  /** Bump to drop a sample file. */
  add?: number;
  /** Uploads one file; call report(0..1). Without it the upload is simulated. */
  onUpload?: (file: CradleFileSource, report: (p: number) => void) => Promise<void>;
  onChange?: (files: CradleFile[]) => void;
};

type Phase = "idle" | "over" | "uploading" | "done" | "rejected";

const MB = 1048576;
const ACCEPT = ["image/jpeg", "image/png", "application/pdf"];
const BY_EXT: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", pdf: "application/pdf" };
const REACH = 22; /* px the core can lean toward the pointer */
const STIFF = 260;
const DAMP = 19;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const CRADLE_SAMPLES: CradleFileSource[] = [
  { name: "cover.jpg", size: 3.2 * MB, type: "image/jpeg" },
  { name: "invoice.pdf", size: 480 * 1024, type: "application/pdf" },
  { name: "report.pdf", size: 24 * MB, type: "application/pdf" },
  { name: "screenshot.png", size: 1.1 * MB, type: "image/png" },
  { name: "clip.mov", size: 8 * MB, type: "video/quicktime" },
  { name: "profile.jpg", size: 2.4 * MB, type: "image/jpeg" },
  { name: "contract.pdf", size: 1.8 * MB, type: "application/pdf" },
];

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/* 1:1 near the centre, asymptotic at the limit */
const band = (d: number) => Math.sign(d) * REACH * (1 - 1 / (Math.abs(d) / REACH + 1));

export function CradleDropzone({
  size = "md",
  maxFiles = 5,
  maxMb = 10,
  add = 0,
  onUpload,
  onChange,
}: CradleDropzoneProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [label, setLabel] = useState("Drop a file");
  const [count, setCount] = useState(0);

  const coreRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const spring = useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, raf: 0, last: 0 });
  const files = useRef<CradleFile[]>([]);
  const queue = useRef<CradleFileSource[]>([]);
  const busy = useRef(false);
  const alive = useRef(true);
  const seq = useRef(0);
  const sample = useRef(0);
  const props = useRef({ maxFiles, maxMb, onUpload, onChange });
  props.current = { maxFiles, maxMb, onUpload, onChange };

  /* One spring owns the core position: every push continues from where it is. */
  const kick = useCallback((tx: number, ty: number, ivx = 0, ivy = 0) => {
    const s = spring.current;
    s.tx = tx; s.ty = ty;
    if (reduced()) return;
    s.vx += ivx; s.vy += ivy;
    if (s.raf) return;
    s.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000);
      s.last = now;
      s.vx += (STIFF * (s.tx - s.x) - DAMP * s.vx) * dt;
      s.vy += (STIFF * (s.ty - s.y) - DAMP * s.vy) * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      const rest = Math.abs(s.vx) + Math.abs(s.vy) < 4 && Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) < 0.2;
      if (rest) { s.x = s.tx; s.y = s.ty; s.vx = 0; s.vy = 0; s.raf = 0; }
      const el = coreRef.current;
      if (el) el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
      if (!rest) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    alive.current = true;
    const s = spring.current;
    return () => { alive.current = false; cancelAnimationFrame(s.raf); s.raf = 0; };
  }, []);

  const drain = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const fill = (p: number) => { if (fillRef.current) fillRef.current.style.transform = `scale(${Math.min(1, Math.max(0, p)).toFixed(3)})`; };
    const emit = () => props.current.onChange?.(files.current.slice());
    while (queue.current.length && alive.current) {
      const src = queue.current.shift() as CradleFileSource;
      const { maxFiles: max, maxMb: mb, onUpload: up } = props.current;
      const type = src.type || BY_EXT[src.name.split(".").pop()?.toLowerCase() ?? ""] || "";
      const ready = files.current.filter((f) => f.status === "ready").length;
      const file: CradleFile = { id: `cradle-${++seq.current}`, name: src.name, size: src.size, status: "uploading" };
      let why = !ACCEPT.includes(type) ? "Not supported" : src.size > mb * MB ? `Over ${mb} MB` : ready >= max ? "Limit reached" : "";
      if (!why) {
        files.current.push(file); emit();
        fill(0.06); setLabel(src.name); setPhase("uploading");
        try {
          if (up) await up(src, fill);
          else for (let i = 1; i <= 7; i++) { await wait(150); if (!alive.current) return; fill(0.06 + (0.94 * i) / 7); }
        } catch { why = "Upload failed"; }
        if (!alive.current) return;
      }
      if (why) {
        file.status = "rejected";
        files.current = files.current.filter((f) => f !== file).concat(file); emit();
        fill(0); setLabel(why); setPhase("rejected");
        kick(0, 0, 620, 0); /* head-shake */
      } else {
        file.status = "ready"; emit();
        fill(1); setCount(ready + 1); setLabel("Uploaded"); setPhase("done");
        kick(0, 0, 0, -300); /* hop */
      }
      await wait(1500);
    }
    busy.current = false;
    if (alive.current) { setPhase("idle"); setLabel("Drop a file"); }
  }, [kick]);

  const take = useCallback((list: CradleFileSource[]) => {
    if (!list.length) return;
    queue.current.push(...list);
    kick(0, 0, 0, 380); /* the catch: dips under the weight, then springs back */
    void drain();
  }, [drain, kick]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    take([CRADLE_SAMPLES[sample.current++ % CRADLE_SAMPLES.length]]);
  }, [add, take]);

  const onDragOver = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const el = coreRef.current;
    if (!el) return;
    const s = spring.current;
    const r = el.getBoundingClientRect();
    kick(band(e.clientX - (r.left + r.width / 2 - s.x)), band(e.clientY - (r.top + r.height / 2 - s.y)));
    if (!busy.current && phase !== "over") { setPhase("over"); setLabel("Release"); }
  };
  const onDragLeave = () => {
    kick(0, 0);
    if (!busy.current) { setPhase("idle"); setLabel("Drop a file"); }
  };
  const onDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files);
    if (!list.length) { onDragLeave(); return; }
    take(list);
  };

  /* a finger has no drag: the core leans toward where the thumb presses */
  const onPress = (e: PointerEvent<HTMLButtonElement>) => {
    const el = coreRef.current;
    if (e.pointerType !== "touch" || !el) return;
    const s = spring.current;
    const r = el.getBoundingClientRect();
    kick(band(e.clientX - (r.left + r.width / 2 - s.x)), band(e.clientY - (r.top + r.height / 2 - s.y)));
  };
  const onLift = (e: PointerEvent<HTMLButtonElement>) => { if (e.pointerType === "touch") kick(0, 0); };

  const shown = Math.min(count, 9);
  return (
    <div className="maito-cradle-dropzone" data-size={size} data-phase={phase}>
      <button
        type="button" className="maito-cradle-dropzone-zone" aria-label="Upload a file"
        onClick={() => pickerRef.current?.click()}
        onPointerDown={onPress} onPointerUp={onLift} onPointerCancel={onLift} onDragEnter={onDragOver} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
      >
        <span className="maito-cradle-dropzone-core" ref={coreRef}>
          <span className="maito-cradle-dropzone-fill" ref={fillRef} />
          <span className="maito-cradle-dropzone-aurora" />
          <svg className="maito-cradle-dropzone-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V6M6.5 11.5 12 6l5.5 5.5" /></svg>
          <svg className="maito-cradle-dropzone-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4.2 4.2L18 8.5" /></svg>
        </span>
        <span className="maito-cradle-dropzone-label" key={label}>
          {label === "Drop a file" ? (
            <>
              <span className="maito-cradle-dropzone-fine">{label}</span>
              <span className="maito-cradle-dropzone-coarse">Tap to add</span>
            </>
          ) : label}
        </span>
        <span className="maito-cradle-dropzone-count">
          <span className="maito-cradle-dropzone-window">
            <span className="maito-cradle-dropzone-strip" style={{ transform: `translateY(${-shown * 10}%)` }}>
              {DIGITS.map((d) => <span key={d} className="maito-cradle-dropzone-digit">{d}</span>)}
            </span>
          </span>
          <span className="maito-cradle-dropzone-max">/ {maxFiles}</span>
        </span>
      </button>
      <input
        ref={pickerRef} type="file" hidden multiple tabIndex={-1} accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={(e) => { take(Array.from(e.target.files ?? [])); e.target.value = ""; }}
      />
      <span className="maito-cradle-dropzone-live" aria-live="polite">{phase === "idle" || phase === "over" ? "" : `${label}. ${count} of ${maxFiles} files.`}</span>
    </div>
  );
}
