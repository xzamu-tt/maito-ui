// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import "./DepthFieldList.css";
import "../../tokens.css";

export type DepthItem = { id: string; label: string; layer: 0 | 1 | 2 };

export interface DepthFieldListProps {
  /** Rows with their depth: 0 is near and urgent, 2 is far and can wait. */
  items?: DepthItem[];
  /** How many rows to show, from 3 to 8. */
  count?: number;
  /** Change this number to put every row back where it started. */
  reset?: number;
  /** Called with the new list after a row moves. */
  onChange?: (items: DepthItem[]) => void;
}

export const DEFAULT_ITEMS: DepthItem[] = [
  { id: "a", label: "Renew domain", layer: 0 },
  { id: "b", label: "Fix login bug", layer: 0 },
  { id: "c", label: "Review draft", layer: 1 },
  { id: "d", label: "Plan offsite", layer: 2 },
  { id: "e", label: "Order supplies", layer: 1 },
  { id: "f", label: "Archive photos", layer: 2 },
  { id: "g", label: "Learn the cello", layer: 2 },
  { id: "h", label: "Update invoices", layer: 1 },
];
const LAYER_NAMES = ["Now", "Soon", "Someday"];
const H = [56, 50, 44];
const GAP = [8, 6, 4];
const SEP = [16, 16];
const EMPTY = 26;

type Slot = { y: number; h: number };
type Layout = { slots: Map<string, Slot>; bands: { top: number; bottom: number }[]; height: number };

function sortByLayer(list: DepthItem[]) {
  return [0, 1, 2].flatMap((l) => list.filter((it) => it.layer === l));
}

function layout(list: DepthItem[]): Layout {
  const slots = new Map<string, Slot>();
  const bands: { top: number; bottom: number }[] = [];
  let y = 0;
  for (let l = 0; l < 3; l++) {
    const top = y;
    const rows = list.filter((it) => it.layer === l);
    rows.forEach((it, i) => {
      if (i) y += GAP[l];
      slots.set(it.id, { y, h: H[l] });
      y += H[l];
    });
    if (!rows.length) y += EMPTY;
    bands.push({ top, bottom: y });
    if (l < 2) y += SEP[l];
  }
  return { slots, bands, height: y };
}

const clampCount = (n: number) => Math.max(3, Math.min(8, Math.round(n)));

export function DepthFieldList({ items = DEFAULT_ITEMS, count = 6, reset = 0, onChange }: DepthFieldListProps) {
  const initial = () => sortByLayer(items.slice(0, clampCount(count)));
  const [list, setList] = useState<DepthItem[]>(initial);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; y: number; layer: 0 | 1 | 2; index: number } | null>(null);
  const [settle, setSettle] = useState<string | null>(null);
  const [landed, setLanded] = useState<{ id: string; n: number } | null>(null);
  const [said, setSaid] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const dragDone = useRef(false);
  const press = useRef<{ id: string; startY: number; rowY: number; moved: boolean } | null>(null);
  const rows = useRef(new Map<string, HTMLDivElement | null>());
  const pos = useRef(0);
  const vel = useRef({ y: 0, t: 0, v: 0 });
  const raf = useRef(0);

  const stopSpring = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = 0;
  };

  useEffect(() => {
    stopSpring();
    setList(sortByLayer(items.slice(0, clampCount(count))));
    setDrag(null);
    setSettle(null);
    setLanded(null);
    setPicked(null);
    // items is usually a literal; count and reset carry the change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, reset]);

  useEffect(() => stopSpring, []);

  // the arrows close on a tap outside their row
  useEffect(() => {
    if (!picked) return;
    const away = (e: PointerEvent) => {
      if (!rows.current.get(picked)?.contains(e.target as Node)) setPicked(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [picked]);

  const commit = (next: DepthItem[], moved: DepthItem, from: number) => {
    const sorted = sortByLayer(next);
    setList(sorted);
    onChange?.(sorted);
    setLanded((l) => ({ id: moved.id, n: (l?.n ?? 0) + 1 }));
    if (moved.layer !== from) setSaid(`${moved.label} moved to ${LAYER_NAMES[moved.layer]}`);
  };

  /** Moves a row one layer nearer (-1) or farther (+1); it lands right next to where it was. */
  const shift = (id: string, dir: -1 | 1) => {
    const it = list.find((x) => x.id === id);
    if (!it) return;
    const layer = Math.max(0, Math.min(2, it.layer + dir)) as 0 | 1 | 2;
    if (layer === it.layer) return;
    const moved = { ...it, layer };
    const rest = list.filter((x) => x.id !== id);
    const at = rest.filter((x) => (dir < 0 ? x.layer <= layer : x.layer < layer)).length;
    commit([...rest.slice(0, at), moved, ...rest.slice(at)], moved, it.layer);
  };

  const rest = drag ? list.filter((x) => x.id !== drag.id) : list;
  const dragged = drag ? list.find((x) => x.id === drag.id) : undefined;
  const preview = (() => {
    if (!drag || !dragged) return list;
    const ghost = { ...dragged, layer: drag.layer };
    const inLayer = rest.filter((x) => x.layer === drag.layer);
    const next = rest.filter((x) => x.layer !== drag.layer);
    const merged = [...inLayer];
    merged.splice(drag.index, 0, ghost);
    return sortByLayer([...next, ...merged]);
  })();
  const view = layout(preview);

  const target = (y: number, id: string) => {
    const base = layout(list.filter((x) => x.id !== id));
    let layer: 0 | 1 | 2 = 2;
    for (let l = 0; l < 2; l++) {
      const gapMid = (base.bands[l].bottom + base.bands[l + 1].top) / 2;
      if (y < gapMid) {
        layer = l as 0 | 1;
        break;
      }
    }
    const peers = list.filter((x) => x.id !== id && x.layer === layer);
    let index = peers.length;
    for (let i = 0; i < peers.length; i++) {
      const s = base.slots.get(peers[i].id)!;
      if (y < s.y + s.h / 2) {
        index = i;
        break;
      }
    }
    return { layer, index };
  };

  /** Carries the released row to its slot with the speed the pointer left it. */
  const spring = (id: string, to: number, v0: number) => {
    stopSpring();
    let y = pos.current, v = v0, last = 0;
    const step = (now: number) => {
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 0.016;
      last = now;
      v += (-320 * (y - to) - 24 * v) * dt;
      y += v * dt;
      const el = rows.current.get(id);
      if (!el || (Math.abs(v) < 4 && Math.abs(y - to) < 0.4)) {
        pos.current = to;
        if (el) el.style.transform = `translateY(${to}px)`;
        raf.current = 0;
        setSettle(null);
        return;
      }
      pos.current = y;
      el.style.transform = `translateY(${y}px)`;
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const onDown = (e: ReactPointerEvent<HTMLDivElement>, id: string) => {
    dragDone.current = false;
    if (e.button !== 0) return;
    // a finger drags only from the grip, so the rest of the row scrolls the page
    if (e.pointerType !== "mouse" && !(e.target as Element).closest(".maito-depth-field-list-grip")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const it = list.find((x) => x.id === id);
    if (!it) return;
    vel.current = { y: 0, t: e.timeStamp, v: 0 };
    if (settle === id) {
      // caught mid-flight: keep going from where it is
      stopSpring();
      const index = list.filter((x) => x.layer === it.layer).findIndex((x) => x.id === id);
      press.current = { id, startY: e.clientY, rowY: pos.current, moved: true };
      vel.current.y = pos.current;
      setSettle(null);
      setDrag({ id, y: pos.current, layer: it.layer, index });
      return;
    }
    const rowY = view.slots.get(id)?.y ?? 0;
    vel.current.y = rowY;
    press.current = { id, startY: e.clientY, rowY, moved: false };
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p) return;
    const dy = e.clientY - p.startY;
    if (!p.moved && Math.abs(dy) < 5) return;
    p.moved = true;
    dragDone.current = true;
    const it = list.find((x) => x.id === p.id)!;
    const max = view.height - H[it.layer];
    let y = p.rowY + dy;
    if (y < 0) y *= 0.35;
    else if (y > max) y = max + (y - max) * 0.35;
    const dt = e.timeStamp - vel.current.t;
    if (dt > 0) vel.current = { y, t: e.timeStamp, v: 0.6 * ((y - vel.current.y) / dt) * 1000 + 0.4 * vel.current.v };
    const t = target(y + H[it.layer] / 2, p.id);
    setDrag({ id: p.id, y, ...t });
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    press.current = null;
    if (!p || !p.moved || !drag || !dragged) {
      setDrag(null);
      return;
    }
    const to = view.slots.get(drag.id)?.y ?? 0;
    commit(preview, { ...dragged, layer: drag.layer }, dragged.layer);
    setDrag(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    pos.current = drag.y;
    setSettle(drag.id);
    const v = e.timeStamp - vel.current.t < 80 ? Math.max(-3000, Math.min(3000, vel.current.v)) : 0;
    spring(drag.id, to, v);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      setPicked((x) => (x === id ? null : id));
      return;
    }
    const i = list.findIndex((x) => x.id === id);
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      if (e.shiftKey) shift(id, e.key === "ArrowUp" ? -1 : 1);
      else {
        const next = list[Math.max(0, Math.min(list.length - 1, i + (e.key === "ArrowUp" ? -1 : 1)))];
        rows.current.get(next.id)?.focus();
      }
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      rows.current.get(list[e.key === "Home" ? 0 : list.length - 1].id)?.focus();
    } else if (e.key === "Escape") {
      setPicked(null);
      (e.currentTarget as HTMLElement).blur();
    }
  };

  const tab = focusId && list.some((x) => x.id === focusId) ? focusId : list[0]?.id;

  return (
    <div className="maito-depth-field-list-root">
      <div className="maito-depth-field-list-list" role="list" aria-label="Priorities by depth" style={{ height: view.height }}>
        {list.map((it) => {
          const live = drag?.id === it.id;
          const free = live || settle === it.id;
          const layer = live ? drag!.layer : it.layer;
          const slot = view.slots.get(it.id) ?? { y: 0, h: H[layer] };
          const y = live ? drag!.y : settle === it.id ? pos.current : slot.y;
          const z = free ? 50 : 10 + preview.findIndex((x) => x.id === it.id);
          const hit = !live && landed?.id === it.id;
          return (
            <div
              key={it.id}
              ref={(el) => {
                rows.current.set(it.id, el);
              }}
              role="listitem"
              tabIndex={it.id === tab ? 0 : -1}
              aria-label={`${it.label}, ${LAYER_NAMES[it.layer]}`}
              className={`maito-depth-field-list-row maito-depth-field-list-l${layer}${free ? " maito-depth-field-list-free" : ""}${live ? " maito-depth-field-list-live" : ""}${picked === it.id ? " maito-depth-field-list-picked" : ""}`}
              style={{ transform: `translateY(${y}px)`, height: H[layer], zIndex: z }}
              onPointerDown={(e) => onDown(e, it.id)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onFocus={() => setFocusId(it.id)}
              onClick={() => {
                if (!dragDone.current) setPicked((x) => (x === it.id ? null : it.id));
                dragDone.current = false;
              }}
              onKeyDown={(e) => onKey(e, it.id)}
            >
              <span className="maito-depth-field-list-card">
                <span
                  key={hit ? landed!.n : 0}
                  className={`maito-depth-field-list-aurora${hit ? " maito-depth-field-list-landed" : ""}`}
                  aria-hidden="true"
                />
                <span className="maito-depth-field-list-face">
                  <span className="maito-depth-field-list-label">{it.label}</span>
                </span>
              </span>
              {picked === it.id && (
                <span className="maito-depth-field-list-moves">
                  {([-1, 1] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      tabIndex={-1}
                      className="maito-depth-field-list-move"
                      aria-label={dir < 0 ? "Bring nearer" : "Push farther"}
                      aria-disabled={it.layer === (dir < 0 ? 0 : 2)}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        shift(it.id, dir);
                      }}
                    >
                      {dir < 0 ? "↑" : "↓"}
                    </button>
                  ))}
                </span>
              )}
              <span className="maito-depth-field-list-grip" aria-hidden="true" />
            </div>
          );
        })}
      </div>
      <p className="maito-depth-field-list-sr" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
