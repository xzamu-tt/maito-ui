// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./FocusPullFilter.css";
import "../../tokens.css";

export type FocusItem = { id: string; label: string };

export interface FocusPullFilterProps {
  /** The whole collection. Every item stays on screen; only its focus changes. */
  items?: FocusItem[];
  /** How many items of the collection to show, from 6 to 24. */
  count?: number;
  /** Search text. The field starts with it and follows it when it changes. */
  query?: string;
  /** Called when an item in focus is picked with a click or Enter. */
  onSelect?: (item: FocusItem) => void;
}

export const DEFAULT_ITEMS: FocusItem[] = [
  { id: "d1", label: "Invoice" },
  { id: "m1", label: "Moodboard" },
  { id: "p1", label: "Design team" },
  { id: "d2", label: "Roadmap" },
  { id: "m2", label: "Logo draft" },
  { id: "p2", label: "Support lead" },
  { id: "d3", label: "Brand guide" },
  { id: "m3", label: "Beach photo" },
  { id: "d4", label: "Contract" },
  { id: "p3", label: "Investors" },
  { id: "m4", label: "Product video" },
  { id: "d5", label: "Meeting notes" },
  { id: "m5", label: "Icon set" },
  { id: "p4", label: "Sales desk" },
  { id: "d6", label: "Budget" },
  { id: "m6", label: "Podcast intro" },
  { id: "d7", label: "Pitch deck" },
  { id: "p5", label: "Mentor" },
  { id: "m7", label: "Banner design" },
  { id: "d8", label: "Release notes" },
  { id: "p6", label: "Print shop" },
  { id: "m8", label: "Sketches" },
  { id: "p7", label: "Studio crew" },
  { id: "d9", label: "Tax report" },
];

function Label({ text, q }: { text: string; q: string }) {
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <b className="maito-focus-pull-filter-hit">{text.slice(at, at + q.length)}</b>
      {text.slice(at + q.length)}
    </>
  );
}

export function FocusPullFilter({ items = DEFAULT_ITEMS, count = 12, query = "", onSelect }: FocusPullFilterProps) {
  const uid = useId();
  const [text, setText] = useState(query);
  const [active, setActive] = useState(-1);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => setText(query), [query]);

  const list = items.slice(0, Math.max(1, Math.min(count, items.length)));
  const q = text.trim().toLowerCase();
  /** Indexes of the items in focus. With an empty field everything is sharp. */
  const order = list.map((_, i) => i).filter((i) => !q || list[i].label.toLowerCase().includes(q));
  const slotOf = new Map(order.map((i, k) => [i, k]));

  useEffect(() => setActive(-1), [q]);

  function pick(i: number) {
    setPicked(list[i].id);
    onSelect?.(list[i]);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!order.length) return;
      e.preventDefault();
      const k = order.indexOf(active);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive(order[k < 0 ? (step > 0 ? 0 : order.length - 1) : (k + step + order.length) % order.length]);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(active);
    } else if (e.key === "Escape") {
      setText("");
    }
  }

  return (
    <div className="maito-focus-pull-filter" role="group" aria-label="Filter the collection">
      <input
        className="maito-focus-pull-filter-input"
        type="text"
        role="combobox"
        aria-label="Search"
        aria-expanded={order.length > 0}
        aria-controls={`${uid}-list`}
        aria-activedescendant={active >= 0 ? `${uid}-o${active}` : undefined}
        aria-autocomplete="list"
        placeholder="Search"
        spellCheck={false}
        maxLength={32}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKey}
      />

      <div className="maito-focus-pull-filter-list" role="listbox" id={`${uid}-list`} aria-label="Results in focus">
        {list.map((it, i) => {
          const slot = slotOf.get(i);
          const on = slot != null;
          return (
            <div
              key={it.id}
              id={`${uid}-o${i}`}
              role={on ? "option" : undefined}
              aria-selected={on ? picked === it.id : undefined}
              aria-hidden={on ? undefined : true}
              className={[
                "maito-focus-pull-filter-item",
                on ? "maito-focus-pull-filter-on" : "",
                active === i ? "maito-focus-pull-filter-active" : "",
                picked === it.id ? "maito-focus-pull-filter-picked" : "",
              ].join(" ")}
              style={{ "--fpf-delay": `${on && q ? Math.min(slot, 8) * 30 : 0}ms` } as CSSProperties}
              onClick={() => (on ? pick(i) : setText(it.label))}
            >
              <span className="maito-focus-pull-filter-chip">
                <Label text={it.label} q={q} />
              </span>
            </div>
          );
        })}
      </div>

      <span className="maito-focus-pull-filter-sr" aria-live="polite">
        {order.length} in focus
      </span>
    </div>
  );
}
