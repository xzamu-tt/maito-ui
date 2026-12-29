// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from "react";
import "./GangRunGrid.css";
import "../../tokens.css";

export type RunStatus = "running" | "waiting" | "done" | "failed" | "queued";

export type GangRun = {
  id: string;
  /** Short name, read by screen readers. */
  label?: string;
  status: RunStatus;
};

export type GangRunGridProps = {
  runs?: GangRun[];
  size?: "small" | "medium" | "large";
  onOpen?: (run: GangRun) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

const s = {
  root: "maito-gang-run-grid",
  defs: "maito-gang-run-grid-defs",
  grid: "maito-gang-run-grid-grid",
  row: "maito-gang-run-grid-row",
  cell: "maito-gang-run-grid-cell",
  nudge: "maito-gang-run-grid-nudge",
  body: "maito-gang-run-grid-body",
  shape: "maito-gang-run-grid-shape",
  fill: "maito-gang-run-grid-fill",
  aurora: "maito-gang-run-grid-aurora",
  sr: "maito-gang-run-grid-sr",
  tip: "maito-gang-run-grid-tip",
};

const SIZE_PX = { small: 28, medium: 34, large: 40 };
/* bigger blobs when the pointer is a finger */
const TOUCH_PX = { small: 44, medium: 46, large: 52 };
const STEP_X = 0.86;

const ROUND = "M20 3C31 3 38 10 38 21C38 32 31 38 20 38C9 38 2 32 2 21C2 10 9 3 20 3Z";
const HAIR = "M2 22C2 15 5 10 9 8Q11 2 15 6Q20 -1 25 6Q29 2 31 8C35 10 38 15 38 22C38 32 31 38 20 38C9 38 2 32 2 22Z";
const JAGGED = "M2 22C2 15 4 11 7 9L10 4L13 8L17 2L20 7L23 2L27 8L30 4L33 9C36 11 38 15 38 22C38 32 31 38 20 38C9 38 2 32 2 22Z";
const PATH: Record<RunStatus, string> = { running: HAIR, waiting: ROUND, done: ROUND, failed: JAGGED, queued: ROUND };

function tilt(i: number) {
  const h = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return ((h - Math.floor(h)) * 8 - 4).toFixed(2);
}

function makeDemoRuns(): GangRun[] {
  const kinds = ["Deploy", "Test suite", "Export", "Sync", "Agent run"];
  const pattern: RunStatus[] = ["done", "running", "done", "waiting", "running", "done", "queued", "running"];
  return Array.from({ length: 46 }, (_, i) => ({
    id: String(780 + i),
    label: `${kinds[i % kinds.length]} #${780 + i}`,
    status: i === 17 ? "failed" : pattern[(i * 5) % pattern.length],
  }));
}

export function GangRunGrid({
  runs,
  size = "medium",
  onOpen,
  ariaLabel = "Runs",
  className,
  style,
}: GangRunGridProps) {
  const fallback = useMemo(makeDemoRuns, []);
  const list = runs ?? fallback;
  const [coarse, setCoarse] = useState(false);
  const px = (coarse ? TOUCH_PX : SIZE_PX)[size];
  const gradId = `maito-grg-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevStatus = useRef(new Map<string, RunStatus>());

  const [cols, setCols] = useState(8);
  const [focus, setFocus] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [alert, setAlert] = useState("");

  useEffect(() => {
    const q = window.matchMedia("(pointer: coarse)");
    const read = () => setCoarse(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  useLayoutEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.max(1, Math.floor((el.clientWidth - px - px * STEP_X * 0.5) / (px * STEP_X)) + 1);
      setCols((c) => (c === next ? c : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [px]);

  // Failures are announced once, when a run changes to failed.
  useEffect(() => {
    const prev = prevStatus.current;
    const failed = list.filter((r) => r.status === "failed" && prev.has(r.id) && prev.get(r.id) !== "failed");
    prevStatus.current = new Map(list.map((r) => [r.id, r.status]));
    if (failed.length) setAlert(failed.map((r) => `${r.label ?? r.id} failed`).join(". "));
  }, [list]);

  const counts = { running: 0, waiting: 0, done: 0, failed: 0, queued: 0 };
  for (const r of list) counts[r.status]++;
  const summary = `${counts.running + counts.waiting} active, ${counts.queued} queued, ${counts.done} done, ${counts.failed} failed`;

  const safeFocus = Math.min(focus, Math.max(0, list.length - 1));
  const selIndex = selected == null ? -1 : list.findIndex((r) => r.id === selected);

  // The huddle makes room: neighbors of the selected run step aside, nearest first.
  const at = (i: number) => ({ x: (i % cols) + (Math.floor(i / cols) % 2 ? 0.5 : 0), y: Math.floor(i / cols) * 0.9 });
  const origin = selIndex < 0 ? null : at(selIndex);
  const part = (i: number): CSSProperties | undefined => {
    if (!origin || i === selIndex) return undefined;
    const p = at(i);
    const dx = p.x - origin.x;
    const dy = p.y - origin.y;
    const d = Math.hypot(dx, dy);
    if (d > 2.3) return undefined;
    const near = d <= 1.3;
    const k = ((near ? 0.2 : 0.07) * px) / d;
    const r = near ? (dx > 0.1 ? 5 : dx < -0.1 ? -5 : 0) : 0;
    return {
      transform: `translate(${(dx * k).toFixed(2)}px, ${(dy * k).toFixed(2)}px) rotate(${r}deg)`,
      transitionDelay: near ? "30ms" : "70ms",
    };
  };

  const toggle = (i: number) => {
    const run = list[i];
    if (!run) return;
    setFocus(i);
    if (run.id === selected) setSelected(null);
    else {
      setSelected(run.id);
      onOpen?.(run);
    }
  };

  /* the whole grid is one target: a tap or a drag picks the closest blob */
  const nearest = (x: number, y: number) => {
    let best = -1;
    let dist = px * 1.1;
    for (let i = 0; i < list.length; i++) {
      const r = cellRefs.current[i]?.getBoundingClientRect();
      if (!r) continue;
      const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2);
      if (d < dist) { dist = d; best = i; }
    }
    return best;
  };

  const drag = useRef({ x: 0, y: 0, down: false, on: false, hit: -1, swallow: false });
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, down: e.pointerType !== "mouse", on: false, hit: -1, swallow: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g.down) return;
    if (!g.on) {
      const dx = Math.abs(e.clientX - g.x);
      if (dx < 8 || dx < Math.abs(e.clientY - g.y)) return;
      g.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const i = nearest(e.clientX, e.clientY);
    if (i < 0 || i === g.hit) return;
    g.hit = i;
    setFocus(i);
    setSelected(list[i].id);
  };
  const onUp = () => {
    const g = drag.current;
    g.down = false;
    if (!g.on) return;
    g.on = false;
    g.swallow = true;
    if (list[g.hit]) onOpen?.(list[g.hit]);
  };
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (drag.current.swallow) { drag.current.swallow = false; return; }
    const cell = (e.target as Element).closest("[data-i]");
    const i = e.detail ? nearest(e.clientX, e.clientY) : cell ? Number(cell.getAttribute("data-i")) : -1;
    if (i < 0) setSelected(null);
    else toggle(i);
  };

  const open = selIndex >= 0;
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!gridRef.current?.contains(e.target as Node)) setSelected(null);
    };
    document.addEventListener("click", away);
    return () => document.removeEventListener("click", away);
  }, [open]);

  /* the name of the chosen run sits above it, clear of the finger */
  const tipRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const tip = tipRef.current;
    const cell = cellRefs.current[selIndex];
    const grid = gridRef.current;
    if (!tip || !cell || !grid) return;
    const mid = cell.offsetLeft + cell.offsetWidth / 2;
    const left = Math.max(0, Math.min(grid.offsetWidth - tip.offsetWidth, mid - tip.offsetWidth / 2));
    tip.style.transform = `translate(${left}px, ${cell.offsetTop - tip.offsetHeight - 8}px)`;
  });

  const move = (to: number) => {
    const n = Math.max(0, Math.min(list.length - 1, to));
    setFocus(n);
    cellRefs.current[n]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = safeFocus;
    const rowStart = i - (i % cols);
    const map: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      ArrowDown: i + cols < list.length ? i + cols : i,
      ArrowUp: i - cols >= 0 ? i - cols : i,
      Home: rowStart,
      End: Math.min(rowStart + cols - 1, list.length - 1),
    };
    if (e.key in map) {
      e.preventDefault();
      move(map[e.key]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle(i);
    } else if (e.key === "Escape") {
      setSelected(null);
    }
  };

  const rows: GangRun[][] = [];
  for (let i = 0; i < list.length; i += cols) rows.push(list.slice(i, i + cols));

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      style={{ ...style, "--grg-cell": `${px}px` } as CSSProperties}
      data-parted={selIndex >= 0 || undefined}
    >
      <svg className={s.defs} width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradId} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0" style={{ stopColor: "var(--grg-bg)" }} />
            <stop offset="0.3" style={{ stopColor: "var(--grg-haze)" }} />
            <stop offset="0.66" style={{ stopColor: "var(--grg-orchid)" }} />
            <stop offset="1" style={{ stopColor: "var(--grg-indigo)" }} />
          </linearGradient>
        </defs>
      </svg>

      <div ref={gridRef} className={s.grid} role="grid" aria-label={ariaLabel} aria-rowcount={rows.length} onKeyDown={onKey}
        onClick={onClick} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        onPointerCancel={() => { drag.current.down = drag.current.on = false; }}>
        {rows.map((row, r) => (
          <div key={r} className={s.row} role="row" data-odd={r % 2 ? "" : undefined}>
            {row.map((run, c) => {
              const i = r * cols + c;
              const on = i === selIndex;
              return (
                <div
                  key={run.id}
                  ref={(el) => { cellRefs.current[i] = el; }}
                  className={s.cell}
                  role="gridcell"
                  tabIndex={i === safeFocus ? 0 : -1}
                  data-i={i}
                  data-status={run.status}
                  data-selected={on || undefined}
                  aria-selected={on}
                  aria-label={`${run.label ?? run.id}, ${run.status}`}
                  style={{ "--grg-rot": `${tilt(i)}deg` } as CSSProperties}
                  onFocus={() => setFocus(i)}
                >
                  <div className={s.nudge} style={part(i)}>
                    <div className={s.body}>
                      <svg className={s.shape} viewBox="0 0 40 40" aria-hidden="true">
                        <path className={s.fill} d={PATH[run.status]} />
                        <path className={s.aurora} d={PATH[run.status]} fill={`url(#${gradId})`} />
                      </svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {open && <div ref={tipRef} className={s.tip} aria-hidden="true">{list[selIndex].label ?? list[selIndex].id}</div>}

      <div className={s.sr} aria-live="assertive">{alert}</div>
      <div className={s.sr} aria-live="polite">{summary}</div>
    </div>
  );
}

export default GangRunGrid;
