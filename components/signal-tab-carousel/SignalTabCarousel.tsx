// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./SignalTabCarousel.css";
import "../../tokens.css";

const p = "maito-signal-tab-carousel";
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const DOCK_MS = 440;
const LAND_MS = 480;
const JUMP_MS = 420;

export type SignalTabItem = {
  id: string;
  title: string;
  signal?: { label: string };
};

export type SignalTabCarouselProps = {
  items?: SignalTabItem[];
  label?: string;
  index?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
};

export const DEFAULT_ITEMS: SignalTabItem[] = [
  { id: "r1", title: "Canopy Loft" },
  { id: "r2", title: "Fern Cabin", signal: { label: "3 left" } },
  { id: "r3", title: "Creek Room" },
  { id: "r4", title: "Ridge Suite", signal: { label: "New" } },
  { id: "r5", title: "Moss Studio" },
  { id: "r6", title: "Grove House" },
  { id: "r7", title: "Bark Room", signal: { label: "Last one" } },
  { id: "r8", title: "Trail Hut" },
  { id: "r9", title: "Sky Deck", signal: { label: "Live" } },
  { id: "r10", title: "Root Cellar" },
  { id: "r11", title: "Sun Room" },
  { id: "r12", title: "Owl Nest", signal: { label: "2 left" } },
];

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function visibleMask(track: HTMLElement): string {
  const lo = track.scrollLeft;
  const hi = lo + track.clientWidth;
  let mask = "";
  for (const card of Array.from(track.children) as HTMLElement[]) {
    const mid = card.offsetLeft + card.offsetWidth / 2;
    mask += mid >= lo && mid <= hi ? "1" : "0";
  }
  return mask;
}

type Flight = { ghost: HTMLSpanElement; anim: Animation };

export function SignalTabCarousel({
  items = DEFAULT_ITEMS,
  label = "Rooms",
  index = 0,
  onIndexChange,
  className,
}: SignalTabCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const segRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flights = useRef(new Map<string, Flight>());
  const prevMask = useRef<string | null>(null);
  const jump = useRef(0);

  const [mask, setMask] = useState("");
  const [focus, setFocus] = useState(0);
  const [said, setSaid] = useState("");
  const uid = useId();

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const measure = () => setMask(visibleMask(track));
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(track);
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, [items.length]);

  // The signature moment: a tab leaves its card, leans back, flies into its segment and the segment lights.
  useLayoutEffect(() => {
    const before = prevMask.current;
    prevMask.current = mask;
    const root = rootRef.current;
    const layer = layerRef.current;
    if (!before || before.length !== mask.length || !root || !layer || reduced()) return;
    const base = root.getBoundingClientRect();
    items.forEach((item, i) => {
      if (!item.signal || before[i] === mask[i]) return;
      const tab = tabRefs.current[i];
      const seg = segRefs.current[i];
      if (!tab || !seg) return;
      const a = tab.getBoundingClientRect();
      const b = seg.getBoundingClientRect();
      const docking = mask[i] === "0";
      const place = (r: DOMRect, dy = 0, grow = 1) =>
        `translate(${r.left - base.left}px, ${r.top - base.top + dy}px) scale(${(r.width / a.width) * grow}, ${(r.height / a.height) * grow})`;
      const lean = b.top < a.top ? 4 : -4;

      // Interrupted mid-flight: the new flight starts where the old ghost is now.
      const old = flights.current.get(item.id);
      let start = docking ? place(a) : place(b);
      let startOpacity = docking ? 1 : 0;
      if (old) {
        start = place(old.ghost.getBoundingClientRect());
        startOpacity = Number(getComputedStyle(old.ghost).opacity);
        old.anim.cancel();
        old.ghost.remove();
      }

      const ghost = tab.cloneNode(true) as HTMLSpanElement;
      ghost.removeAttribute("data-docked");
      ghost.className = `${p}-tab ${p}-ghost`;
      layer.appendChild(ghost);
      tab.style.opacity = "0";
      seg.removeAttribute("data-landed");

      const anim = ghost.animate(
        docking
          ? [
              { transform: start, opacity: startOpacity, easing: FEEDBACK },
              { transform: place(a, lean, 1.06), opacity: 1, offset: 0.24, easing: "cubic-bezier(.5,0,.2,1)" },
              { transform: place(b), opacity: 1, offset: 0.9 },
              { transform: place(b), opacity: 0 },
            ]
          : [
              { transform: start, opacity: startOpacity, easing: FEEDBACK },
              { transform: place(b, -lean), opacity: 1, offset: 0.16, easing: SPRING },
              { transform: place(a), opacity: 1 },
            ],
        { duration: docking ? DOCK_MS : LAND_MS, fill: "forwards" },
      );
      flights.current.set(item.id, { ghost, anim });
      anim.onfinish = () => {
        ghost.remove();
        flights.current.delete(item.id);
        tab.style.opacity = "";
        if (docking) seg.setAttribute("data-landed", "");
      };
    });
  }, [mask, items]);

  useEffect(
    () => () => {
      cancelAnimationFrame(jump.current);
      flights.current.forEach((f) => {
        f.anim.cancel();
        f.ghost.remove();
      });
      flights.current.clear();
    },
    [],
  );

  const scrollToCard = useCallback((i: number) => {
    const track = trackRef.current;
    const card = track?.children[i] as HTMLElement | undefined;
    if (!track || !card) return;
    const max = track.scrollWidth - track.clientWidth;
    const target = Math.max(0, Math.min(max, card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2));
    cancelAnimationFrame(jump.current);
    if (reduced()) {
      track.scrollLeft = target;
      return;
    }
    // Starts from the live scroll position, so a second jump continues instead of snapping.
    const from = track.scrollLeft;
    const t0 = performance.now();
    track.style.scrollSnapType = "none";
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / JUMP_MS);
      track.scrollLeft = from + (target - from) * (1 - Math.pow(1 - k, 4));
      if (k < 1) jump.current = requestAnimationFrame(step);
      else track.style.scrollSnapType = "";
    };
    jump.current = requestAnimationFrame(step);
  }, []);

  const go = (i: number, moveFocus: boolean, announce = true) => {
    const n = Math.max(0, Math.min(items.length - 1, i));
    const it = items[n];
    if (!it) return;
    setFocus(n);
    if (n !== index) onIndexChange?.(n);
    scrollToCard(n);
    if (announce) setSaid(`${n + 1} of ${items.length}, ${it.title}${it.signal ? `, ${it.signal.label}` : ""}`);
    if (moveFocus) (trackRef.current?.children[n] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  const first = useRef(true);
  useEffect(() => {
    go(index, false, !first.current);
    first.current = false;
  }, [index]);

  /* The bar is one touch strip: a tap or a sideways slide picks the nearest segment.
     Touch acts on release or after sideways travel, so a page scroll never moves the cards. */
  const scrub = useRef<{ x: number; sliding: boolean; at: number } | null>(null);
  const pick = (x: number) => {
    let best = 0;
    let dist = Infinity;
    segRefs.current.slice(0, items.length).forEach((seg, i) => {
      if (!seg) return;
      const r = seg.getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2));
      if (d < dist) { dist = d; best = i; }
    });
    if (scrub.current && scrub.current.at !== best) {
      scrub.current.at = best;
      go(best, false);
    }
  };
  const onBarDown = (e: PointerEvent<HTMLOListElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrub.current = { x: e.clientX, sliding: false, at: -1 };
  };
  const onBarMove = (e: PointerEvent) => {
    const s = scrub.current;
    if (!s || (!s.sliding && Math.abs(e.clientX - s.x) < 8)) return;
    s.sliding = true;
    pick(e.clientX);
  };
  const onBarUp = (e: PointerEvent) => {
    pick(e.clientX);
    scrub.current = null;
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: focus + 1, ArrowLeft: focus - 1, Home: 0, End: items.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    go(keys[e.key], true);
  };

  return (
    <div
      ref={rootRef}
      className={[p, className].filter(Boolean).join(" ")}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <ol
        className={`${p}-bar`}
        aria-label={`${label} signals`}
        onPointerDown={onBarDown}
        onPointerMove={onBarMove}
        onPointerUp={onBarUp}
        onPointerCancel={() => { scrub.current = null; }}
      >
        {items.map((it, i) => (
          <li key={it.id} className={`${p}-cell`}>
            <button
              ref={(el) => { segRefs.current[i] = el; }}
              type="button"
              className={`${p}-seg`}
              data-here={mask[i] === "1" ? "" : undefined}
              data-lit={it.signal && mask[i] === "0" ? "" : undefined}
              aria-label={it.signal ? `${it.title}, ${it.signal.label}` : it.title}
              aria-controls={`${uid}-${i}`}
              onClick={() => go(i, false)}
            >
              <span className={`${p}-pip`} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>

      <div ref={trackRef} className={`${p}-track`} onKeyDown={onKey}>
        {items.map((it, i) => (
          <div
            key={it.id}
            id={`${uid}-${i}`}
            className={`${p}-card`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${items.length}`}
            tabIndex={i === focus ? 0 : -1}
            onFocus={() => setFocus(i)}
          >
            {it.signal && (
              <span
                ref={(el) => { tabRefs.current[i] = el; }}
                className={`${p}-tab`}
                data-docked={mask[i] === "0" ? "" : undefined}
              >
                <span className={`${p}-dot`} aria-hidden="true" />
                {it.signal.label}
              </span>
            )}
            <span className={`${p}-title`}>{it.title}</span>
          </div>
        ))}
      </div>

      <div ref={layerRef} className={`${p}-layer`} aria-hidden="true" />
      <span className={`${p}-sr`} aria-live="polite">{said}</span>
    </div>
  );
}

export default SignalTabCarousel;
