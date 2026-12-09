// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./RedactionVeil.css";
import "../../tokens.css";

const HEAL_MS = 2400;
const WAVE_MS = 420;

type Block = { x: number; y: number; size: number; gi: number };
type Wave = "open" | "close" | "none";
type Vars = CSSProperties & Record<`--${string}`, string>;

export interface RedactionVeilProps {
  variant?: "key" | "balance";
  value?: string;
  label?: string;
  seconds?: number;
}

export function RedactionVeil({ variant = "key", value = "", label = "", seconds = 8 }: RedactionVeilProps) {
  const secret = value || (variant === "balance" ? "$48,250.17" : "sk_live_demo_7Hq2Vx9KpL3m");
  const name = label || (variant === "balance" ? "Balance" : "API key");
  const chars = [...secret];

  const [open, setOpen] = useState(false);
  const [wave, setWave] = useState<Wave>("none");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [gone, setGone] = useState<boolean[]>([]);
  const [live, setLive] = useState("");
  const innerRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const veilRef = useRef<HTMLSpanElement>(null);
  const heal = useRef<number[]>([]);
  const clock = useRef(0);
  const drag = useRef({ on: false, x: 0, y: 0, moved: false });

  /* fit the text to the pill, then lay one or two square blocks over each glyph */
  useLayoutEffect(() => {
    const inner = innerRef.current, text = textRef.current, veil = veilRef.current;
    if (!inner || !text || !veil) return;
    const big = variant === "balance";
    const build = () => {
      const start = big ? 44 : 17;
      text.style.fontSize = start + "px";
      const fit = Math.max(big ? 26 : 12, Math.min(start, (start * inner.clientWidth) / Math.max(1, text.scrollWidth) * 0.98));
      text.style.fontSize = fit + "px";
      let seed = 3;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const ib = inner.getBoundingClientRect(), vb = veil.getBoundingClientRect();
      const base = Math.max(13, Math.min(big ? 40 : 22, fit * (big ? 0.8 : 1.1)));
      const out: Block[] = [];
      Array.from(text.children).forEach((s, gi) => {
        const r = s.getBoundingClientRect();
        if (r.right > ib.right + 1) return;
        const n = big || rnd() < 0.35 ? 2 : 1;
        for (let j = 0; j < n; j++) {
          const size = Math.round(base * (0.75 + rnd() * 0.5));
          const cx = r.left + r.width / 2 - vb.left + (rnd() - 0.5) * 6;
          const cy = r.top + r.height * 0.52 - vb.top + (rnd() - 0.5) * (n === 2 ? size * 0.6 : 5);
          out.push({ x: cx - size / 2, y: cy - size / 2, size, gi });
        }
      });
      out.sort((a, b) => a.x - b.x);
      setBlocks(out);
      setGone(g => out.map((_, i) => g[i] ?? false));
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [variant, secret]);

  useEffect(() => () => { clearTimeout(clock.current); heal.current.forEach(clearTimeout); }, []);
  useEffect(() => { cover(false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [variant, secret]);

  function reveal() {
    heal.current.forEach(clearTimeout);
    clearTimeout(clock.current);
    setWave("open");
    setOpen(true);
    setGone(blocks.map(() => true));
    setLive(variant === "key" ? chars.join(" ") : secret);
    clock.current = window.setTimeout(() => cover(true), seconds * 1000);
  }
  function cover(say: boolean) {
    clearTimeout(clock.current);
    heal.current.forEach(clearTimeout);
    setWave("close");
    setOpen(false);
    setGone(g => g.map(() => false));
    if (say) setLive("Hidden");
  }

  /* scratch: drag over the veil to lift only the blocks you touch; they heal on their own */
  function scratch(e: PointerEvent) {
    const vb = veilRef.current?.getBoundingClientRect();
    if (!vb) return;
    const px = e.clientX - vb.left, py = e.clientY - vb.top;
    const hit: number[] = [];
    blocks.forEach((b, i) => {
      if (gone[i]) return;
      const dx = Math.max(b.x - px, 0, px - (b.x + b.size)), dy = Math.max(b.y - py, 0, py - (b.y + b.size));
      if (Math.hypot(dx, dy) <= 6) hit.push(i);
    });
    if (!hit.length) return;
    setWave("none");
    setGone(g => g.map((v, i) => v || hit.includes(i)));
    hit.forEach(i => heal.current.push(window.setTimeout(() => setGone(g => g.map((v, k) => (k === i ? false : v))), HEAL_MS + (i % 5) * 120)));
  }
  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    drag.current = { on: true, x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.on || open) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
    d.moved = true;
    scratch(e);
  };
  const onUp = () => { drag.current.on = false; };
  const onClick = () => {
    if (drag.current.moved) { drag.current.moved = false; return; }
    if (open) cover(true); else reveal();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && open) cover(true); };

  const step = Math.min(28, WAVE_MS / Math.max(1, blocks.length));
  const first: Record<number, number> = {};
  blocks.forEach((b, i) => { if (first[b.gi] === undefined) first[b.gi] = i; });
  const peek = (gi: number) => first[gi] !== undefined && blocks.every((b, i) => b.gi !== gi || gone[i]);
  const cls = (n: string) => `maito-redaction-veil-${n}`;
  return (
    <div className={[cls("root"), open && cls("open")].filter(Boolean).join(" ")} data-variant={variant}>
      <button type="button" className={cls("field")} aria-pressed={open} aria-label={`${name}, ${open ? "visible" : "hidden"}`}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClick={onClick} onKeyDown={onKey}>
        <span className={cls("aura")} aria-hidden="true" />
        <span ref={innerRef} className={cls("inner")} aria-hidden="true">
          <span ref={textRef} className={cls("text")}>
            {chars.map((ch, gi) => (
              <span key={gi} className={[cls("glyph"), (open || peek(gi)) && cls("peek")].filter(Boolean).join(" ")}
                style={{ "--d": wave === "open" ? `${Math.round((first[gi] ?? 0) * step) + 110}ms` : "0ms" } as Vars}>{ch}</span>
            ))}
          </span>
          <span ref={veilRef} className={cls("veil")}>
            {blocks.map((b, i) => (
              <span key={i} className={[cls("blk"), gone[i] && cls("gone")].filter(Boolean).join(" ")}
                style={{ left: b.x, top: b.y, width: b.size, height: b.size,
                  "--d": wave === "open" ? `${Math.round(i * step)}ms` : wave === "close" ? `${Math.round((blocks.length - 1 - i) * step)}ms` : "0ms" } as Vars} />
            ))}
          </span>
        </span>
      </button>
      <div className={cls("sr")} aria-live="polite">{live}</div>
    </div>
  );
}
