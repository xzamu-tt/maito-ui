// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./DiscardTrail.css";
import "../../tokens.css";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

const P = "maito-discard-trail-";
const SPRING = "cubic-bezier(.34, 1.56, .64, 1)";
const EASE = "cubic-bezier(.22, 1, .36, 1)";
const FADE = [1, 0.85, 0.72, 0.6];
const KEPT = 4;

export type DiscardItem = { id: string; name: string };
type Gone = { id: string; from: number };
type Move = { rects: Map<string, DOMRect>; fly: { from: string; to: string } };

export const DEFAULT_ITEMS: DiscardItem[] = [
  { id: "a", name: "March invoice" },
  { id: "b", name: "New lead" },
  { id: "c", name: "Design review" },
  { id: "d", name: "Autumn banner" },
  { id: "e", name: "Contract draft" },
  { id: "f", name: "Supplier" },
];

export type DiscardTrailProps = {
  /** Raise by one to discard the last item. */
  discard?: number;
  /** Raise by one to restore the latest discarded item. */
  restore?: number;
  /** The first four start in the list, the rest in the trail. */
  items?: DiscardItem[];
  className?: string;
};

export function DiscardTrail({ discard = 0, restore = 0, items = DEFAULT_ITEMS, className }: DiscardTrailProps) {
  const nameOf = (id: string) => items.find((it) => it.id === id)?.name ?? id;
  const [list, setList] = useState<string[]>(() => items.slice(0, KEPT).map((it) => it.id));
  const [trail, setTrail] = useState<Gone[]>(() => items.slice(KEPT).map((it, i) => ({ id: it.id, from: KEPT + i })));
  const [live, setLive] = useState("");

  const els = useRef(new Map<string, HTMLLIElement>());
  const runs = useRef<Animation[]>([]);
  const move = useRef<Move | null>(null);
  const focusNext = useRef<string | null>(null);

  const hold = (key: string) => (el: HTMLLIElement | null) => {
    if (el) els.current.set(key, el);
    else els.current.delete(key);
  };
  /* where everything is on screen right now, mid-flight included */
  const snap = () => {
    const rects = new Map<string, DOMRect>();
    els.current.forEach((el, key) => rects.set(key, el.getBoundingClientRect()));
    return rects;
  };

  const doDiscard = (id: string, keepFocus = false) => {
    const idx = list.indexOf(id);
    if (idx < 0) return;
    move.current = { rects: snap(), fly: { from: `r:${id}`, to: `c:${id}` } };
    const rest = list.filter((x) => x !== id);
    if (keepFocus) focusNext.current = rest[idx] ? `r:${rest[idx]}` : rest[idx - 1] ? `r:${rest[idx - 1]}` : `c:${id}`;
    setList(rest);
    setTrail((t) => [{ id, from: idx }, ...t]);
    setLive(`Discarded ${nameOf(id)}.`);
  };

  const doRestore = (id: string, keepFocus = false) => {
    const idx = trail.findIndex((t) => t.id === id);
    if (idx < 0) return;
    move.current = { rects: snap(), fly: { from: `c:${id}`, to: `r:${id}` } };
    const next = list.slice();
    next.splice(Math.min(trail[idx].from, next.length), 0, id);
    const rest = trail.filter((t) => t.id !== id);
    if (keepFocus) focusNext.current = rest[idx] ? `c:${rest[idx].id}` : rest[idx - 1] ? `c:${rest[idx - 1].id}` : `r:${id}`;
    setList(next);
    setTrail(rest);
    setLive(`Restored ${nameOf(id)}.`);
  };

  /* action props: each raise runs once */
  const seen = useRef({ discard, restore });
  useEffect(() => {
    if (discard === seen.current.discard) return;
    seen.current.discard = discard;
    if (list.length) doDiscard(list[list.length - 1]);
  }, [discard]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (restore === seen.current.restore) return;
    seen.current.restore = restore;
    if (trail.length) doRestore(trail[0].id);
  }, [restore]); // eslint-disable-line react-hooks/exhaustive-deps

  /* every element travels from where it was to where it now belongs */
  useIso(() => {
    const m = move.current;
    move.current = null;
    if (m && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      runs.current.forEach((a) => a.cancel());
      runs.current = [];
      let k = 0;
      els.current.forEach((el, key) => {
        el.style.zIndex = "";
        const flying = m.fly.to === key;
        const was = m.rects.get(flying ? m.fly.from : key);
        if (!was) return;
        const now = el.getBoundingClientRect();
        const dx = was.left - now.left, dy = was.top - now.top;
        const at = (y: number, s: number) => `translate(${dx}px, ${dy + y}px) scale(${s})`;
        let run: Animation | undefined;
        if (flying && key[0] === "c") {
          /* row drops into the trail: lift, fall, overshoot, rest */
          run = el.animate(
            [
              { transform: at(0, 1), easing: EASE },
              { transform: at(-5, 1.06), offset: 0.2, easing: SPRING },
              { transform: "none" },
            ],
            { duration: 520 },
          );
          const glow = el.querySelector(`.${P}glow`);
          if (glow) runs.current.push(glow.animate(
            [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }],
            { duration: 1300, easing: "ease-in-out" },
          ));
        } else if (flying) {
          /* chip climbs back to its old row: dip, rise, overshoot, rest */
          el.style.zIndex = "2";
          run = el.animate(
            [
              { transform: at(0, 0.7), opacity: 0.5, easing: EASE },
              { transform: at(5, 0.66), opacity: 1, offset: 0.2, easing: SPRING },
              { transform: "none", opacity: 1 },
            ],
            { duration: 520 },
          );
          run.onfinish = () => { el.style.zIndex = ""; };
        } else if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          run = el.animate([{ transform: at(0, 1) }, { transform: "none" }], {
            duration: 380, delay: 30 * k++, easing: EASE, fill: "backwards",
          });
        }
        if (run) runs.current.push(run);
      });
    }
    const f = focusNext.current;
    focusNext.current = null;
    if (f) els.current.get(f)?.querySelector("button")?.focus();
  }, [list, trail]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && trail.length) {
      e.preventDefault();
      doRestore(trail[0].id, true);
    }
  };

  return (
    <div className={[`${P}root`, className].filter(Boolean).join(" ")} onKeyDown={onKey}>
      <ul className={`${P}list`} aria-label="Items">
        {list.map((id) => (
          <li key={id} className={`${P}row`} ref={hold(`r:${id}`)}>
            <span className={`${P}nm`}>{nameOf(id)}</span>
            <button type="button" className={`${P}x`} aria-label={`Discard ${nameOf(id)}`} onClick={(e) => doDiscard(id, e.detail === 0)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <ul className={`${P}trail`} aria-label="Discarded items">
        {trail.map((t, i) => (
          <li key={t.id} className={`${P}chip`} ref={hold(`c:${t.id}`)}
            style={{ "--dt-o": FADE[Math.min(i, FADE.length - 1)] } as CSSProperties}>
            <span className={`${P}glow`} aria-hidden="true" />
            <button type="button" className={`${P}pill`} aria-label={`Restore ${nameOf(t.id)}`} onClick={(e) => doRestore(t.id, e.detail === 0)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" />
              </svg>
              <span className={`${P}nm`}>{nameOf(t.id)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={`${P}sr`} aria-live="polite">{live}</div>
    </div>
  );
}
