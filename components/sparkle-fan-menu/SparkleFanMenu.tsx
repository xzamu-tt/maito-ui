// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./SparkleFanMenu.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const c = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).map((n) => `maito-sparkle-fan-menu-${n}`).join(" ");

export type FanIcon = "photo" | "voice" | "location" | "file" | "poll" | "event";
export type FanTool = { id: string; label: string; icon: FanIcon };
export type FanLayout = "arc" | "corner";
export type FanSize = "regular" | "compact";

export type SparkleFanMenuProps = {
  /** 3 to 6 tools work best. Defaults to the first `count` built-in tools. */
  tools?: FanTool[];
  /** How many built-in tools to show when `tools` is not given, 3 to 6. */
  count?: number;
  /** Half circle above the button, or a quarter circle for a button in the bottom-right corner. */
  layout?: FanLayout;
  size?: FanSize;
  onSelect?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
};

export const ALL_TOOLS: FanTool[] = [
  { id: "photo", label: "Photo", icon: "photo" },
  { id: "voice", label: "Voice note", icon: "voice" },
  { id: "location", label: "Location", icon: "location" },
  { id: "file", label: "File", icon: "file" },
  { id: "poll", label: "Poll", icon: "poll" },
  { id: "event", label: "Event", icon: "event" },
];

const ICONS: Record<FanIcon, string> = {
  photo: "M4 8h3l2-3h6l2 3h3v11H4zM15.5 13a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0",
  voice: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  location: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM14.5 9.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  poll: "M6 20v-8M12 20V5M18 20v-5",
  event: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
};

const HOLD_MS = 300;
const DEAD_PX = 24;
const SLOP_PX = 10;

/* where each tool sits: angle in degrees (0 = right, -90 = up) and radius */
const spots = (n: number, layout: FanLayout, size: FanSize) => {
  const span = layout === "arc" ? 180 : 90;
  const gap = size === "compact" ? 48 : 58;
  const r = Math.round(Math.max(size === "compact" ? 84 : 104, (n * gap) / ((span * Math.PI) / 180)));
  return Array.from({ length: n }, (_, i) => {
    const a = -180 + ((i + 0.5) * span) / n;
    const rad = (a * Math.PI) / 180;
    return { a, r, x: r * Math.cos(rad), y: r * Math.sin(rad) };
  });
};

const Icon = ({ name, className }: { name: FanIcon; className: string }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>
);

export function SparkleFanMenu({
  tools: toolsProp,
  count = 4,
  layout = "arc",
  size = "regular",
  onSelect,
  ariaLabel = "Add",
  className,
}: SparkleFanMenuProps) {
  const tools = toolsProp ?? ALL_TOOLS.slice(0, Math.min(ALL_TOOLS.length, Math.max(3, Math.round(count))));
  const n = tools.length;
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const center = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const hold = useRef({ timer: 0, held: false, skipClick: false, x: 0, y: 0 });
  const focusOnOpen = useRef<number | null>(null);
  const closeTimer = useRef(0);

  const at = spots(n, layout, size);
  useEffect(() => () => { clearTimeout(hold.current.timer); clearTimeout(closeTimer.current); }, []);

  useEffect(() => {
    if (open && focusOnOpen.current !== null) {
      items.current[focusOnOpen.current]?.focus();
      focusOnOpen.current = null;
    }
  }, [open]);

  /* a press anywhere outside closes */
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!root.current?.contains(e.target as Node)) close(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = (refocus = true) => {
    setOpen(false);
    setFocus(null);
    if (refocus) center.current?.focus();
  };

  const show = (first: number | null) => {
    focusOnOpen.current = first;
    setOpen(true);
    setSaid("");
  };

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setFocus(i);
    setSaid(tools[i].label);
    onSelect?.(tools[i].id);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closeTimer.current = window.setTimeout(() => { setPicked(null); close(); }, still ? 0 : 360);
  };

  /* the direction from the center picks the tool, so the thumb never has to reach it or cover it */
  const hit = (x: number, y: number) => {
    const box = center.current!.getBoundingClientRect();
    const dx = x - (box.left + box.width / 2), dy = y - (box.top + box.height / 2);
    if (Math.hypot(dx, dy) < DEAD_PX) return null;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    let best: number | null = null, off = (layout === "arc" ? 180 : 90) / n / 2 + 12;
    at.forEach((s, i) => {
      const d = Math.abs(((angle - s.a + 540) % 360) - 180);
      if (d < off) { off = d; best = i; }
    });
    return best;
  };

  /* press and hold, slide toward a tool, let go to choose it */
  const begin = () => { clearTimeout(hold.current.timer); hold.current.held = true; show(null); };
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    hold.current.skipClick = false;
    if (e.button !== 0 || open) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hold.current = { ...hold.current, held: false, x: e.clientX, y: e.clientY };
    hold.current.timer = window.setTimeout(begin, HOLD_MS);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hold.current;
    if (h.held) setFocus(hit(e.clientX, e.clientY));
    else if (e.pointerType === "mouse" && e.buttons === 1 && !open && Math.hypot(e.clientX - h.x, e.clientY - h.y) > SLOP_PX) begin();
  };
  const up = (e: PointerEvent) => {
    clearTimeout(hold.current.timer);
    if (!hold.current.held) return;
    hold.current.held = false;
    hold.current.skipClick = true;
    const i = hit(e.clientX, e.clientY);
    if (i !== null) pick(i);
  };
  const cancel = () => { clearTimeout(hold.current.timer); hold.current.held = false; };

  /* a swipe scrolls the page; once the hold has opened the fan, the finger belongs to the menu */
  useEffect(() => {
    const button = center.current!;
    const keep = (e: TouchEvent) => { if (hold.current.held && e.cancelable) e.preventDefault(); };
    button.addEventListener("touchmove", keep, { passive: false });
    return () => button.removeEventListener("touchmove", keep);
  }, []);

  const toggle = (e: MouseEvent) => {
    if (hold.current.skipClick) { hold.current.skipClick = false; return; }
    if (open) close(false);
    else show(e.detail === 0 ? 0 : null);
  };

  const centerKeys = (e: KeyboardEvent) => {
    if (!open && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); show(0); }
  };

  const menuKeys = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const cur = focus ?? 0;
    let to: number | null = null;
    if (e.key in step) to = (cur + step[e.key] + n) % n;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    else if (e.key === "Tab") { close(false); return; }
    if (to === null) return;
    e.preventDefault();
    items.current[to]?.focus();
  };

  const rootKeys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) { e.preventDefault(); close(); }
  };

  return (
    <div
      ref={root}
      className={[c("root", layout, size === "compact" && "compact", open && "open"), className].filter(Boolean).join(" ")}
      onKeyDown={rootKeys}
    >
      <ul role="menu" id={menuId} aria-label={ariaLabel} className={c("menu")} onKeyDown={menuKeys}>
        {tools.map((t, i) => (
          <li role="none" key={t.id}>
            <button
              ref={(el) => { items.current[i] = el; }}
              type="button" role="menuitem" aria-label={t.label}
              tabIndex={focus === i || (focus === null && i === 0) ? 0 : -1}
              className={c("tool", focus === i && "focus", picked === i && "picked")}
              style={{ "--sfm-a": `${at[i].a}deg`, "--sfm-r": `${at[i].r}px`, "--sfm-i": i, "--sfm-n": n } as CSSProperties}
              onPointerEnter={() => setFocus(i)}
              onPointerLeave={() => { const k = items.current.findIndex((el) => el === document.activeElement); setFocus(k < 0 ? null : k); }}
              onFocus={() => setFocus(i)}
              onClick={() => pick(i)}
            >
              <span className={c("face")}>
                <span className={c("aurora")} />
                <Icon name={t.icon} className={c("icon")} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <button
        ref={center}
        type="button"
        className={c("center")}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
        onClick={toggle}
        onKeyDown={centerKeys}
      >
        <span className={c("plus")} aria-hidden="true" />
      </button>

      <span className={c("name", (picked ?? focus) !== null && open && "shown")} style={{ "--sfm-r": `${at[0].r}px` } as CSSProperties} aria-hidden="true">
        {tools[picked ?? focus ?? 0]?.label}
      </span>

      <span className={c("sr")} aria-live="polite">{said}</span>
    </div>
  );
}
