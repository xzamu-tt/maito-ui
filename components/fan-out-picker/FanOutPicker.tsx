// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./FanOutPicker.css";
import "../../tokens.css";

export type FanOutSet = "social" | "team" | "deploy";

export type FanOutPickerProps = {
  /** Which set of destinations is shown. */
  set?: FanOutSet;
  /** How many destinations are selected. */
  selected?: number;
  /** Number that restores the selection each time it increases. */
  reset?: number;
  className?: string;
  /** Destinations to show in place of the set; the first ones start selected. */
  items?: FanOutItem[];
};

const ICON: Record<string, ReactNode> = {
  camera: <><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></>,
  play: <><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/></>,
  music: <><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></>,
  chat: <><path d="M4 5h16v11H9l-5 4z"/></>,
  briefcase: <><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></>,
  cube: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></>,
  flask: <><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></>,
  server: <><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></>,
};

export type FanOutItem = { id: string; name: string; icon?: string; initials?: string };
type Item = FanOutItem;

export const DEFAULT_SETS: Record<FanOutSet, { start: string[]; items: Item[] }> = {
  social: {
    start: ["gallery", "audio", "news"],
    items: [
      { id: "gallery", name: "Gallery", icon: "camera" },
      { id: "video", name: "Video", icon: "play" },
      { id: "audio", name: "Audio", icon: "music" },
      { id: "forum", name: "Forum", icon: "chat" },
      { id: "partners", name: "Partners", icon: "briefcase" },
      { id: "news", name: "Email", icon: "mail" },
    ],
  },
  team: {
    start: ["ana", "marta", "sofia"],
    items: [
      { id: "ana", name: "Ana", initials: "AN" },
      { id: "luis", name: "Luis", initials: "LU" },
      { id: "marta", name: "Marta", initials: "MA" },
      { id: "raul", name: "Raul", initials: "RA" },
      { id: "ivan", name: "Ivan", initials: "IV" },
      { id: "sofia", name: "Sofia", initials: "SO" },
    ],
  },
  deploy: {
    start: ["dev", "us", "qa"],
    items: [
      { id: "dev", name: "Dev", icon: "cube" },
      { id: "qa", name: "QA", icon: "flask" },
      { id: "can", name: "Canary", icon: "eye" },
      { id: "eu", name: "Europe", icon: "globe" },
      { id: "us", name: "US East", icon: "server" },
      { id: "prod", name: "Prod", icon: "shield" },
    ],
  },
};

const SPRING = "cubic-bezier(.34, 1.56, .64, 1)";

/** The start items come first, then the rest in order, so three selected is the default picture. */
function fresh(set: FanOutSet, count: number, custom?: Item[]): string[] {
  const ids = (custom ?? DEFAULT_SETS[set].items).map((i) => i.id);
  const start = custom ? [] : DEFAULT_SETS[set].start;
  const order = [...start, ...ids.filter((id) => !start.includes(id))];
  return order.slice(0, Math.min(ids.length, Math.max(0, Math.round(count))));
}

export function FanOutPicker({ set = "social", selected = 3, reset = 0, className, items: custom }: FanOutPickerProps) {
  const list = custom?.length ? custom : undefined;
  const items = list ?? DEFAULT_SETS[set].items;
  const [sel, setSel] = useState<string[]>(() => fresh(set, selected, list));
  const [bulk, setBulk] = useState(false);
  const [focusIdx, setFocusIdx] = useState(0);
  const [live, setLive] = useState("");
  const originRef = useRef<HTMLElement>(null);
  const tileEls = useRef<(HTMLButtonElement | null)[]>([]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setBulk(true);
    setSel(fresh(set, selected, list));
  }, [set, selected, reset]);

  function toggle(i: number) {
    const id = items[i].id;
    const on = !sel.includes(id);
    const next = on ? [...sel, id] : sel.filter((x) => x !== id);
    setBulk(false);
    setSel(next);
    setLive(`${next.length} of ${items.length} selected`);
    const face = tileEls.current[i]?.firstElementChild?.lastElementChild;
    face?.getAnimations().forEach((a) => a.cancel());
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* Anticipation: the origin dips, then pushes the line out. */
    originRef.current?.animate(
      [{ transform: "scale(1)" }, { transform: "scale(.6)", offset: 0.3 }, { transform: "scale(1.5)", offset: 0.6 }, { transform: "scale(1)" }],
      { duration: 480, easing: "cubic-bezier(.22, 1, .36, 1)" },
    );
    /* Follow-through: the tile takes the hit when the line lands, then springs back. */
    face?.animate(
      [{ transform: "none", easing: "ease-out" }, { transform: "translateY(3px) scale(.95)", offset: 0.3, easing: SPRING }, { transform: "none" }],
      { delay: 250, duration: 520 },
    );
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      if (!sel.length) return;
      setBulk(true);
      setSel([]);
      setLive(`0 of ${items.length} selected`);
      return;
    }
    const i = tileEls.current.indexOf(e.target as HTMLButtonElement);
    const last = items.length - 1;
    const to = ({ ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: last } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tileEls.current[Math.min(last, Math.max(0, to))]?.focus();
  }

  const gid = "maito-fan-out-picker-aurora";
  const path = (i: number) => {
    const x = ((i + 0.5) / items.length) * 100;
    return `M50 0C50 62 ${x} 38 ${x} 100`;
  };

  return (
    <div className={"maito-fan-out-picker-root" + (className ? " " + className : "")}>
      <div className="maito-fan-out-picker-fan" aria-hidden="true">
        <svg className="maito-fan-out-picker-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
              <stop offset="0" stopColor="var(--fop-haze)" />
              <stop offset=".5" stopColor="var(--fop-orchid)" />
              <stop offset="1" stopColor="var(--fop-indigo)" />
            </linearGradient>
          </defs>
          {items.map((it, i) => <path key={it.id} className="maito-fan-out-picker-base" d={path(i)} />)}
        </svg>
        {items.map((it, i) => (
          <span
            key={set + it.id}
            className="maito-fan-out-picker-mask"
            data-on={sel.includes(it.id) ? "" : undefined}
            style={{ transitionDelay: bulk ? i * 40 + "ms" : undefined }}
          >
            <svg className="maito-fan-out-picker-svg" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ transitionDelay: bulk ? i * 40 + "ms" : undefined }}>
              <path className="maito-fan-out-picker-line" d={path(i)} stroke={`url(#${gid})`} />
            </svg>
          </span>
        ))}
        <i className="maito-fan-out-picker-origin" ref={originRef} />
      </div>
      <div className="maito-fan-out-picker-tiles" role="group" aria-label="Destinations" onKeyDown={onKey}>
        {items.map((it, i) => (
          <button
            key={set + it.id}
            ref={(el) => { tileEls.current[i] = el; }}
            className="maito-fan-out-picker-tile"
            type="button"
            role="checkbox"
            aria-checked={sel.includes(it.id)}
            tabIndex={i === focusIdx ? 0 : -1}
            onFocus={() => setFocusIdx(i)}
            onClick={() => toggle(i)}
          >
            <span className="maito-fan-out-picker-disc">
              <span className="maito-fan-out-picker-ring" style={{ transitionDelay: bulk ? i * 40 + 200 + "ms" : undefined }} />
              <span className="maito-fan-out-picker-face">
                {it.initials ?? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {ICON[it.icon!]}
                  </svg>
                )}
              </span>
            </span>
            <span className="maito-fan-out-picker-name">{it.name}</span>
          </button>
        ))}
      </div>
      <div className="maito-fan-out-picker-sr" aria-live="polite">{live}</div>
    </div>
  );
}
