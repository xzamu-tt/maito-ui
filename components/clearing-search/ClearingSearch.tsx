// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef } from "react";
import "./ClearingSearch.css";
import "../../tokens.css";

export type ClearingSearchProps = {
  /** Text typed into the field when the piece mounts or this prop changes. */
  query?: string;
  /** Faded hint inside the empty field. */
  placeholder?: string;
  /** Called with the option that was chosen. */
  onSelect?: (label: string) => void;
  /** Option chips around the field. */
  labels?: string[];
  className?: string;
};

export const DEFAULT_LABELS = ["Cobbler", "Jam", "Sorbet", "Smoothie", "Tart", "Galette", "Iced tea"];
const P = "maito-clearing-search-";

type Axis = "x" | "y" | "s" | "o";
type Chip = {
  i: number; label: string; el: HTMLElement; matched: boolean; startAt: number;
  p: Record<Axis, number>; v: Record<Axis, number>; t: Record<Axis, number>;
};
const AXES: Axis[] = ["x", "y", "s", "o"];

/* Every chip is a spring between its rest spot on the rim and a ring around the field. The loop stops when all are at rest. */
function engine(frame: HTMLDivElement, input: HTMLInputElement, lb: HTMLUListElement, live: HTMLElement, ids: string, onSelect: (l: string) => void) {
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zero = () => ({ x: 0, y: 0, s: 1, o: 0 });
  const chips: Chip[] = Array.from(frame.querySelectorAll<HTMLElement>("." + P + "chip")).map((el, i) => ({
    i, label: el.textContent ?? "", el, matched: false, startAt: 0, p: zero(), v: { x: 0, y: 0, s: 0, o: 0 }, t: zero(),
  }));
  let query = "", active = -1, W = 0, H = 0, ready = false, raf = 0, lastCount = -1;
  const results = () => chips.filter((c) => c.matched);

  function layout(stagger: boolean) {
    const q = query.trim().toLowerCase();
    const now = performance.now();
    const n = chips.length;
    const was = chips.map((c) => c.matched);
    chips.forEach((c) => { c.matched = !!q && c.label.toLowerCase().includes(q); });
    const res = results();
    const homeRx = W / 2 - 46, homeRy = H / 2 - 18;
    const ringRx = Math.min(W / 2 - 44, 140), ringRy = 62;

    chips.forEach((c) => {
      const a = -Math.PI / 2 + (c.i / n) * Math.PI * 2;
      const hx = Math.cos(a) * homeRx, hy = Math.sin(a) * homeRy;
      if (!q) {
        c.t = { x: hx, y: hy, s: 0.92, o: 0.6 };
        if (stagger) c.startAt = now + c.i * 25;
      } else if (c.matched) {
        const k = res.indexOf(c);
        const b = -Math.PI / 2 + (k / res.length) * Math.PI * 2;
        const tx = Math.cos(b) * ringRx, ty = Math.sin(b) * ringRy;
        if (stagger && (tx !== c.t.x || ty !== c.t.y)) c.startAt = now + k * 40;
        c.t = { x: tx, y: ty, s: 1, o: 1 };
        /* anticipation: a newly matched chip leans away from the field before it comes in */
        if (!was[c.i] && !reduce()) {
          const L = Math.hypot(c.p.x, c.p.y) || 1;
          c.v.x += (c.p.x / L) * 170;
          c.v.y += (c.p.y / L) * 170;
        }
      } else {
        c.t = { x: hx * 1.1, y: hy * 1.1, s: 0.8, o: 0 };
      }
      c.el.classList.toggle(P + "off", !!q && !c.matched);
    });

    if (active >= res.length) active = res.length - 1;
    sync(res);
    if (reduce() || !ready) {
      chips.forEach((c) => { c.p = { ...c.t }; c.v = { x: 0, y: 0, s: 0, o: 0 }; });
      paint();
    } else kick();
  }

  function sync(res: Chip[]) {
    const q = query.trim();
    input.setAttribute("aria-expanded", String(res.length > 0));
    lb.textContent = "";
    res.forEach((c, k) => {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.id = ids + "opt-" + c.i;
      li.setAttribute("aria-selected", String(k === active));
      li.textContent = c.label;
      lb.appendChild(li);
    });
    const act = res[active];
    if (act) input.setAttribute("aria-activedescendant", ids + "opt-" + act.i);
    else input.removeAttribute("aria-activedescendant");
    chips.forEach((c) => c.el.classList.toggle(P + "lit", c === act));
    const count = q ? res.length : -1;
    if (count !== lastCount) {
      lastCount = count;
      live.textContent = count < 0 ? "" : count === 0 ? "No results" : count === 1 ? "1 result" : count + " results";
    }
  }

  function paint() {
    chips.forEach((c) => {
      c.el.style.transform = `translate(${c.p.x.toFixed(2)}px, ${c.p.y.toFixed(2)}px) translate(-50%, -50%) scale(${c.p.s.toFixed(3)})`;
      c.el.style.opacity = String(Math.max(0, Math.min(1, c.p.o)).toFixed(3));
    });
  }

  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  function step(now: number) {
    raf = 0;
    const dt = 1 / 60;
    let moving = false;
    chips.forEach((c) => {
      if (now < c.startAt) { moving = true; return; }
      for (const a of AXES) {
        const unit = a === "x" || a === "y" ? 1 : 0.01;
        c.v[a] += (150 * (c.t[a] - c.p[a]) - 13 * c.v[a]) * dt;
        c.p[a] += c.v[a] * dt;
        if (Math.abs(c.t[a] - c.p[a]) > 0.05 * unit || Math.abs(c.v[a]) > 0.05 * unit) moving = true;
        else { c.p[a] = c.t[a]; c.v[a] = 0; }
      }
    });
    paint();
    if (moving) kick();
  }

  function setQuery(v: string) {
    query = v;
    if (input.value !== v) input.value = v;
    active = -1;
    layout(true);
  }
  function choose(c: Chip) {
    setQuery(c.label);
    active = results().indexOf(c);
    if (!reduce()) c.v.s += 2.6;
    layout(false);
    live.textContent = c.label + " selected";
    onSelect(c.label);
  }

  const onInput = () => setQuery(input.value);
  const onKey = (ev: KeyboardEvent) => {
    const res = results();
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      if (!res.length) return;
      ev.preventDefault();
      active = (active + (ev.key === "ArrowDown" ? 1 : -1) + res.length + (active < 0 && ev.key === "ArrowUp" ? 1 : 0)) % res.length;
      layout(false);
    } else if (ev.key === "Enter") {
      const c = res[active] || res[0];
      if (c) { ev.preventDefault(); choose(c); }
    } else if (ev.key === "Escape") {
      ev.preventDefault();
      setQuery("");
    }
  };
  const onClick = (ev: MouseEvent) => {
    const el = (ev.target as HTMLElement).closest("." + P + "chip");
    const c = chips.find((x) => x.el === el);
    if (!c) return;
    choose(c);
    input.focus();
  };
  input.addEventListener("input", onInput);
  input.addEventListener("keydown", onKey);
  frame.addEventListener("click", onClick);

  const ro = new ResizeObserver(() => {
    const w = frame.clientWidth, h = frame.clientHeight;
    if (ready && Math.abs(w - W) < 0.5 && Math.abs(h - H) < 0.5) return;
    W = w; H = h;
    layout(false);
    ready = true;
  });
  ro.observe(frame);

  return {
    setQuery: (v: string) => { if (v !== query) setQuery(v); },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      input.removeEventListener("input", onInput);
      input.removeEventListener("keydown", onKey);
      frame.removeEventListener("click", onClick);
    },
  };
}

export function ClearingSearch({ query = "", placeholder = "Find a recipe", onSelect, labels = DEFAULT_LABELS, className = "" }: ClearingSearchProps) {
  const ids = useId().replace(/:/g, "") + "-";
  const frame = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const lb = useRef<HTMLUListElement>(null);
  const live = useRef<HTMLParagraphElement>(null);
  const select = useRef(onSelect);
  select.current = onSelect;
  const api = useRef<ReturnType<typeof engine> | null>(null);
  const queryRef = useRef(query);
  queryRef.current = query;

  useEffect(() => {
    if (!frame.current || !input.current || !lb.current || !live.current) return;
    const a = engine(frame.current, input.current, lb.current, live.current, ids, (l) => select.current?.(l));
    api.current = a;
    if (queryRef.current) a.setQuery(queryRef.current);
    return () => {
      a.destroy();
      api.current = null;
    };
  }, [ids, labels.join("\n")]);

  useEffect(() => {
    api.current?.setQuery(query);
  }, [query]);

  return (
    <div ref={frame} className={`maito-clearing-search ${className}`}>
      {labels.map((label) => (
        <div key={label} className={P + "chip"} aria-hidden="true" style={{ opacity: 0 }}>
          <span className={P + "face"}>{label}</span>
        </div>
      ))}
      <input
        ref={input}
        className={P + "input"}
        type="text"
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        role="combobox"
        aria-expanded="false"
        aria-controls={ids + "lb"}
        aria-autocomplete="list"
        aria-label="Search recipes"
      />
      <ul ref={lb} id={ids + "lb"} className={P + "sr"} role="listbox" aria-label="Results" />
      <p ref={live} className={P + "sr"} aria-live="polite" />
    </div>
  );
}
