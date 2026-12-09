// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./TractorBeamSelect.css";
import "../../tokens.css";

const P = "maito-tractor-beam-select-";

export type TractorFileType = "image" | "doc" | "folder";
export type TractorFile = { name: string; type: TractorFileType };

export type TractorBeamSelectProps = {
  files?: TractorFile[];
  /** Roomy tiles or a dense grid. */
  density?: "grid" | "dense";
  /** How many files are selected. */
  selected?: number;
  className?: string;
};

export const DEFAULT_FILES: TractorFile[] = [
  { name: "Beach", type: "image" },
  { name: "Brief", type: "doc" },
  { name: "Assets", type: "folder" },
  { name: "Sunset", type: "image" },
  { name: "Invoice", type: "doc" },
  { name: "Fonts", type: "folder" },
  { name: "Portrait", type: "image" },
  { name: "Contract", type: "doc" },
  { name: "Drafts", type: "folder" },
  { name: "Skyline", type: "image" },
  { name: "Notes", type: "doc" },
  { name: "Archive", type: "folder" },
];

const LABELS: Record<TractorFileType, string> = { image: "Image", doc: "Document", folder: "Folder" };

const GLYPHS: Record<TractorFileType, string> = {
  image: "M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3.5 16.5l4.5-5 4 4 3-3 5.5 5M15.5 8.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 1 0 0-2.4",
  doc: "M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v5h5M9 13h6M9 17h4",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
};

const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Item = TractorFile & { id: string };

export function TractorBeamSelect({ files = DEFAULT_FILES, density = "grid", selected = 0, className }: TractorBeamSelectProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const orbRef = useRef<HTMLSpanElement>(null);
  const [items, setItems] = useState<Item[]>(() => files.map((f, i) => ({ ...f, id: `f${i}` })));
  const [aboard, setAboard] = useState<string[]>([]);
  const [rising, setRising] = useState(false);
  const [focusId, setFocusId] = useState("f0");
  const [live, setLive] = useState("");
  const anchor = useRef<number | null>(null);

  useEffect(() => {
    setItems(files.map((f, i) => ({ ...f, id: `f${i}` })));
    setAboard([]);
  }, [files]);

  const tileEl = (id: string) => gridRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`) ?? null;

  /* a copy of the tile icon is pulled along a curve into the counter (dir 1) or handed back (dir -1) */
  const fly = (id: string, dir: 1 | -1, delay: number) => {
    const root = rootRef.current, fx = fxRef.current, orb = orbRef.current;
    const ico = tileEl(id)?.querySelector<HTMLElement>(`.${P}ico`);
    if (!root || !fx || !orb || !ico || reduced()) return;
    const c = root.getBoundingClientRect(), a = ico.getBoundingClientRect(), o = orb.getBoundingClientRect();
    const A = { x: a.left - c.left, y: a.top - c.top };
    const B = { x: o.left - c.left + o.width / 2 - a.width / 2, y: o.top - c.top + o.height / 2 - a.height / 2 };
    const ctrl = { x: A.x + (A.x < B.x ? -30 : 30), y: (A.y + B.y) / 2 };
    const g = ico.cloneNode(true) as HTMLElement;
    g.className = `${P}ghost`;
    g.style.width = `${a.width}px`;
    g.style.height = `${a.height}px`;
    fx.appendChild(g);
    const frames: Keyframe[] = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      /* pulled in: slow start, fast finish. handed back: fast start, soft landing */
      const t = dir > 0 ? u * u * (3 - 2 * u) : (1 - u) ** 3;
      const x = (1 - t) ** 2 * A.x + 2 * (1 - t) * t * ctrl.x + t * t * B.x;
      const y = (1 - t) ** 2 * A.y + 2 * (1 - t) * t * ctrl.y + t * t * B.y;
      const far = dir > 0 ? u : 1 - u;
      frames.push({ transform: `translate(${x}px, ${y + (dir > 0 && i === 0 ? 3 : 0)}px) scale(${1 - 0.72 * t})`, opacity: far < 0.08 ? 0 : far > 0.94 ? 0 : 1, offset: u });
    }
    const done = () => g.remove();
    if (dir > 0) {
      /* anticipation: the icon dips before it lets go */
      ico.animate([{ transform: "none", easing: FEEDBACK }, { transform: "translateY(3px) scale(.88)", offset: 0.3, easing: SPRING }, { transform: "none" }], { duration: 460, delay });
      g.animate(frames, { duration: 500, delay: delay + 110, fill: "both" }).finished.then(done, done);
      /* follow-through: the counter catches it */
      const catchAt = delay + 110 + 440;
      orb.animate([{ transform: "scale(1)", easing: FEEDBACK }, { transform: "scale(1.6)", offset: 0.28, easing: SPRING }, { transform: "scale(1)" }], { duration: 480, delay: catchAt });
      pillRef.current?.animate([{ transform: "translateY(0)", easing: FEEDBACK }, { transform: "translateY(-2px)", offset: 0.28, easing: SPRING }, { transform: "translateY(0)" }], { duration: 480, delay: catchAt });
    } else {
      g.animate(frames, { duration: 420, delay, fill: "both" }).finished.then(done, done);
      ico.animate([{ transform: "scale(.82)" }, { transform: "none" }], { duration: 420, delay: delay + 360, easing: SPRING });
    }
  };

  const abduct = (ids: string[]) => {
    const fresh = ids.filter((id) => !aboard.includes(id));
    if (!fresh.length) return;
    fresh.forEach((id, i) => fly(id, 1, i * 40));
    setRising(true);
    setAboard((a) => [...a, ...fresh]);
    setLive(`${aboard.length + fresh.length} selected`);
  };

  const release = (ids: string[]) => {
    const out = ids.filter((id) => aboard.includes(id));
    if (!out.length) return;
    out.forEach((id, i) => fly(id, -1, i * 30));
    setRising(false);
    setAboard((a) => a.filter((x) => !out.includes(x)));
    setLive(aboard.length > out.length ? `${aboard.length - out.length} selected` : "Nothing selected");
  };

  const toggle = (id: string) => (aboard.includes(id) ? release([id]) : abduct([id]));

  /* the selected prop sets how many files are selected */
  const first = useRef(true);
  useEffect(() => {
    if (first.current && selected === 0) {
      first.current = false;
      return;
    }
    first.current = false;
    const want = Math.max(0, Math.min(items.length, selected));
    if (want > aboard.length) abduct(items.filter((it) => !aboard.includes(it.id)).slice(0, want - aboard.length).map((it) => it.id));
    else if (want < aboard.length) release(aboard.slice(want));
  }, [selected]);

  const tiles = () => [...(gridRef.current?.querySelectorAll<HTMLElement>(`.${P}tile`) ?? [])];
  const cols = () => {
    const t = tiles();
    if (t.length < 2) return 1;
    const i = t.findIndex((li) => li.offsetTop !== t[0].offsetTop);
    return i === -1 ? t.length : i;
  };
  const focusTile = (li: HTMLElement) => {
    setFocusId(li.dataset.id!);
    li.focus();
  };

  const onGridKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const list = tiles();
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const step = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols(), ArrowUp: -cols() } as Record<string, number>)[e.key];
    if (step) {
      e.preventDefault();
      const j = Math.max(0, Math.min(list.length - 1, i + step));
      if (e.shiftKey) {
        if (anchor.current === null) anchor.current = i;
        const a = Math.min(anchor.current, j), b = Math.max(anchor.current, j);
        abduct(list.slice(a, b + 1).map((li) => li.dataset.id!));
      } else anchor.current = null;
      focusTile(list[j]);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      anchor.current = i;
      toggle(list[i].dataset.id!);
    } else if (e.key === "Escape") release(aboard);
  };

  const n = aboard.length;
  const rove = items.some((it) => it.id === focusId) ? focusId : items[0]?.id;

  return (
    <div ref={rootRef} className={`${P}root${density === "dense" ? ` ${P}dense` : ""}${className ? ` ${className}` : ""}`}>
      <button
        ref={pillRef}
        type="button"
        className={`${P}pill${n ? ` ${P}loaded` : ""}`}
        aria-label="Clear selection"
        aria-disabled={!n}
        onClick={() => release(aboard)}
      >
        <span ref={orbRef} className={`${P}orb`} />
        <span className={`${P}count`} style={{ width: `${String(items.length).length}ch` }} aria-hidden="true">
          <span className={`${P}strip`} style={{ transform: `translateY(${-n * 1.25}em)`, transitionDelay: rising ? "520ms" : "0ms" }}>
            {Array.from({ length: items.length + 1 }, (_, k) => (
              <span key={k}>{k}</span>
            ))}
          </span>
        </span>
        <span aria-hidden="true">selected</span>
      </button>

      <ul ref={gridRef} className={`${P}grid`} role="listbox" aria-multiselectable="true" aria-label="Files" onKeyDown={onGridKey}>
        {items.map((it, i) => (
          <li
            key={it.id}
            data-id={it.id}
            role="option"
            aria-selected={aboard.includes(it.id)}
            aria-label={`${it.name}, ${LABELS[it.type]}`}
            tabIndex={it.id === rove ? 0 : -1}
            className={`${P}tile${aboard.includes(it.id) ? ` ${P}on` : ""}`}
            onClick={(e) => {
              anchor.current = i;
              focusTile(e.currentTarget);
              toggle(it.id);
            }}
          >
            <span className={`${P}ico`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={GLYPHS[it.type]} />
              </svg>
            </span>
            {density === "grid" && <span className={`${P}name`}>{it.name}</span>}
          </li>
        ))}
      </ul>

      <div ref={fxRef} className={`${P}fx`} aria-hidden="true" />
      <p className={`${P}sr`} aria-live="polite">
        {live}
      </p>
    </div>
  );
}
