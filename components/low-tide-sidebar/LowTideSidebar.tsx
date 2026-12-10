// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import "./LowTideSidebar.css";
import "../../tokens.css";

const p = "maito-low-tide-sidebar";

export type LowTideIcon = "home" | "projects" | "messages" | "calendar" | "settings";

export type LowTideItem = {
  id: string;
  label: string;
  icon?: LowTideIcon | ReactNode;
  href?: string;
};

export type LowTideSidebarProps = {
  items?: LowTideItem[];
  active?: string;
  defaultActive?: string;
  onSelect?: (id: string) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  className?: string;
};

export const SAMPLE: LowTideItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "projects", label: "Projects", icon: "projects" },
  { id: "messages", label: "Messages", icon: "messages" },
  { id: "calendar", label: "Calendar", icon: "calendar" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const GLYPHS: Record<LowTideIcon, ReactNode> = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
  projects: <path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4.2l2 2.2H19a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17z" />,
  messages: <path d="M4.5 6.5A2 2 0 0 1 6.5 4.5h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5v-3.5h0a1 1 0 0 1-1-1z" />,
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  settings: <path d="M5 7h9m4 0h1M5 12h3m4 0h7M5 17h9m4 0h1M14 5v4M8 10v4M14 15v4" />,
};

function Glyph({ icon }: { icon: LowTideItem["icon"] }) {
  const g = typeof icon === "string" && icon in GLYPHS ? GLYPHS[icon as LowTideIcon] : null;
  if (!g) return <span className={`${p}-icon`} aria-hidden="true">{icon}</span>;
  return (
    <svg className={`${p}-icon`} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {g}
    </svg>
  );
}

export function LowTideSidebar({
  items = SAMPLE,
  active,
  defaultActive = "home",
  onSelect,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  label = "Main",
  className,
}: LowTideSidebarProps) {
  const listId = useId();
  const links = useRef<(HTMLElement | null)[]>([]);
  const [ownActive, setOwnActive] = useState(defaultActive);
  const [low, setLow] = useState(collapsed ?? defaultCollapsed);
  const [live, setLive] = useState("");
  const current = active ?? ownActive;
  const index = Math.max(0, items.findIndex((it) => it.id === current));

  useEffect(() => {
    if (collapsed !== undefined) setLow(collapsed);
  }, [collapsed]);
  useEffect(() => {
    setOwnActive(defaultActive);
  }, [defaultActive]);

  const toggle = () => {
    setLow(!low);
    setLive(low ? "Expanded" : "Collapsed");
    onCollapsedChange?.(!low);
  };

  const select = (id: string) => {
    setOwnActive(id);
    onSelect?.(id);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const at = links.current.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    links.current[(to + items.length) % items.length]?.focus();
  };

  return (
    <nav
      aria-label={label}
      className={[p, className].filter(Boolean).join(" ")}
      data-low={low || undefined}
      style={{ "--lts-at": index } as CSSProperties}
    >
      <div className={`${p}-surface`} aria-hidden="true">
        <div className={`${p}-clip`}>
          <div className={`${p}-sheet`} />
        </div>
      </div>

      <button
        type="button"
        className={`${p}-toggle`}
        aria-expanded={!low}
        aria-controls={listId}
        aria-label={low ? "Expand sidebar" : "Collapse sidebar"}
        onClick={toggle}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13.5 7 8.5 12l5 5M18 7l-5 5 5 5" />
        </svg>
      </button>

      <div className={`${p}-pill`} aria-hidden="true">
        <div className={`${p}-pill-clip`}>
          <div className={`${p}-pill-end`}>
            <div className={`${p}-pill-paint`} />
          </div>
        </div>
      </div>

      <ul id={listId} className={`${p}-list`} onKeyDown={onKeyDown}>
        {items.map((it, i) => {
          const on = i === index;
          const inner = (
            <>
              <Glyph icon={it.icon} />
              <span className={`${p}-label`} aria-hidden="true">{it.label}</span>
            </>
          );
          const common = {
            ref: (el: HTMLElement | null) => { links.current[i] = el; },
            className: `${p}-link`,
            "aria-current": on ? ("page" as const) : undefined,
            "aria-label": it.label,
            "data-on": on || undefined,
            style: { "--lts-i": i } as CSSProperties,
            onClick: () => select(it.id),
          };
          return (
            <li key={it.id}>
              {it.href ? <a href={it.href} {...common}>{inner}</a> : <button type="button" {...common}>{inner}</button>}
            </li>
          );
        })}
      </ul>
      <span className={`${p}-sr`} aria-live="polite">{live}</span>
    </nav>
  );
}

export default LowTideSidebar;
