// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./TileFoldAccordion.css";
import "../../tokens.css";

const p = "maito-tile-fold-accordion";
const MAX_TILES = 6;
const GAP = 3;
const SLIDE_MS = 420;
// Longest fold-up: last stagger step plus one tile's transition.
const CLOSE_MS = (MAX_TILES - 1) * 30 + 240;

export type TileFoldSize = "compact" | "default" | "large";

export type TileFoldItem = {
  id: string;
  title: string;
  body?: ReactNode;
};

export type TileFoldAccordionProps = {
  items?: TileFoldItem[];
  size?: TileFoldSize;
  multiple?: boolean;
  open?: string[];
  defaultOpen?: string[];
  onOpenChange?: (open: string[]) => void;
  className?: string;
};

const UNIT: Record<TileFoldSize, number> = { compact: 32, default: 48, large: 64 };

export const DEFAULT_ITEMS: TileFoldItem[] = [
  {
    id: "shipping",
    title: "Shipping",
    body: "Orders leave the warehouse within two business days. Returns are free for 30 days: print the label from your order page and drop the box at any pickup point.",
  },
  {
    id: "sizing",
    title: "Sizing",
    body: "Our shirts run true to size. If you are between two sizes, pick the larger one for a relaxed fit.",
  },
  {
    id: "care",
    title: "Care",
    body: "Wash cold, inside out. Dry flat in the shade. Do not bleach and do not iron the print.",
  },
  {
    id: "warranty",
    title: "Warranty",
    body: "Every seam is covered. Send us a photo and we repair or replace the piece at no cost.",
  },
];

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

type PanelState = "open" | "closing" | "closed";

type PanelProps = {
  item: TileFoldItem;
  state: PanelState;
  unit: number;
  regionId: string;
  headerId: string;
};

function Panel({ item, state, unit, regionId, headerId }: PanelProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(2);

  // The strip is as many tiles tall as the answer.
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const measure = () => {
      if (!el.offsetHeight) return;
      setCount(Math.min(MAX_TILES, Math.max(1, Math.ceil((el.offsetHeight + GAP) / (unit + GAP)))));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [unit]);

  return (
    <div
      id={regionId}
      role="region"
      aria-labelledby={headerId}
      className={`${p}-panel`}
      data-state={state}
      hidden={state === "closed"}
    >
      <div className={`${p}-strip`} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className={`${p}-tile`}
            style={
              {
                "--tfa-i": i,
                "--tfa-r": count - 1 - i,
                "--tfa-n": count,
                "--tfa-y": `${count > 1 ? (i / (count - 1)) * 100 : 0}%`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div ref={bodyRef} className={`${p}-body`}>
        {item.body}
      </div>
    </div>
  );
}

export function TileFoldAccordion({
  items = DEFAULT_ITEMS,
  size = "default",
  multiple = false,
  open,
  defaultOpen,
  onOpenChange,
  className,
}: TileFoldAccordionProps) {
  const [inner, setInner] = useState<string[]>(() => defaultOpen ?? (items[0] ? [items[0].id] : []));
  const openIds = open ?? inner;
  const openKey = openIds.join("\u0000");
  const [closing, setClosing] = useState<string[]>([]);
  const uid = useId();
  const unit = UNIT[size] ?? UNIT.default;

  const rootRef = useRef<HTMLDivElement>(null);
  const sections = useRef(new Map<string, HTMLDivElement>());
  const headers = useRef(new Map<string, HTMLButtonElement>());
  const tops = useRef(new Map<string, number>());
  const prevOpen = useRef(openIds);
  const timers = useRef(new Map<string, number>());

  const toggle = (id: string) => {
    const next = openIds.includes(id) ? openIds.filter((x) => x !== id) : multiple ? [...openIds, id] : [id];
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };

  // A section that just closed keeps its panel, out of flow, while the strip folds back up.
  // Reopening it mid-fold cancels the timer and the tiles turn around from where they are.
  useLayoutEffect(() => {
    const before = prevOpen.current;
    prevOpen.current = openIds;
    const left = before.filter((id) => !openIds.includes(id));
    const back = openIds.filter((id) => timers.current.has(id));
    back.forEach((id) => {
      clearTimeout(timers.current.get(id));
      timers.current.delete(id);
    });
    if (!left.length && !back.length) return;
    setClosing((c) => [...c.filter((id) => !openIds.includes(id)), ...left.filter((id) => !c.includes(id))]);
    left.forEach((id) => {
      clearTimeout(timers.current.get(id));
      timers.current.set(
        id,
        window.setTimeout(() => {
          timers.current.delete(id);
          setClosing((c) => c.filter((x) => x !== id));
        }, reduced() ? 0 : CLOSE_MS),
      );
    });
  }, [openKey]);

  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  // Rows below a change slide to their new place from wherever they are now (FLIP, transform only).
  useLayoutEffect(() => {
    const still = reduced();
    sections.current.forEach((el, id) => {
      const top = el.offsetTop;
      const was = tops.current.get(id);
      tops.current.set(id, top);
      if (was === undefined || was === top || still) return;
      const now = new DOMMatrix(getComputedStyle(el).transform).m42;
      el.style.transition = "none";
      el.style.transform = `translateY(${was - top + now}px)`;
      el.getBoundingClientRect();
      el.style.transition = `transform ${SLIDE_MS}ms cubic-bezier(.22,1,.36,1)`;
      el.style.transform = "";
    });
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => sections.current.forEach((el, id) => tops.current.set(id, el.offsetTop)));
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items.map((it) => headers.current.get(it.id)).filter(Boolean) as HTMLButtonElement[];
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const go = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: list.length - 1 }[e.key];
    if (go === undefined) return;
    e.preventDefault();
    list[(go + list.length) % list.length].focus();
  };

  return (
    <div
      ref={rootRef}
      className={className ? `${p} ${className}` : p}
      data-size={size}
      style={{ "--tfa-u": `${unit}px` } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const state: PanelState = isOpen ? "open" : closing.includes(item.id) ? "closing" : "closed";
        const headerId = `${uid}-h-${item.id}`;
        const regionId = `${uid}-r-${item.id}`;
        return (
          <div
            key={item.id}
            className={`${p}-section`}
            data-open={isOpen || undefined}
            ref={(el) => {
              if (el) sections.current.set(item.id, el);
              else sections.current.delete(item.id);
            }}
          >
            <button
              id={headerId}
              type="button"
              className={`${p}-head`}
              aria-expanded={isOpen}
              aria-controls={regionId}
              onClick={() => toggle(item.id)}
              ref={(el) => {
                if (el) headers.current.set(item.id, el);
                else headers.current.delete(item.id);
              }}
            >
              <span className={`${p}-key`} aria-hidden="true">
                <svg className={`${p}-chevron`} viewBox="0 0 24 24">
                  <polyline points="9.5,6 15.5,12 9.5,18" />
                </svg>
              </span>
              <span className={`${p}-title`}>{item.title}</span>
            </button>
            <Panel item={item} state={state} unit={unit} regionId={regionId} headerId={headerId} />
          </div>
        );
      })}
    </div>
  );
}

export default TileFoldAccordion;
