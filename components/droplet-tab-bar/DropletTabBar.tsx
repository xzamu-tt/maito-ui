// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./DropletTabBar.css";
import "../../tokens.css";

export type DropletTab = {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
};

export type DropletTabBarProps = {
  tabs?: DropletTab[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const c = "maito-droplet-tab-bar";

const Icon = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export const DEFAULT_TABS: DropletTab[] = [
  { id: "home", label: "Home", icon: <Icon d="M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" /> },
  { id: "search", label: "Search", icon: <Icon d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.9-3.9" /> },
  { id: "saved", label: "Saved", icon: <Icon d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z" /> },
  { id: "profile", label: "Profile", icon: <Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0" /> },
];

/* Droplet spring, in tab-widths. */
const K = 230; // pull toward the tab
const C = 20; // damping: one small overshoot
const HOLD_MS = 90; // anticipation: squash and lean back before leaving
const KICK = 0.8; // lean-back speed, tab-widths per second
const QK = 900; // squash spring
const QC = 45;

export function DropletTabBar({
  tabs = DEFAULT_TABS,
  value,
  defaultValue,
  onChange,
  label = "Main",
  className,
  style,
}: DropletTabBarProps) {
  const [ownValue, setOwnValue] = useState(defaultValue ?? tabs[0]?.id);
  const active = value ?? ownValue;
  const index = Math.max(0, tabs.findIndex((t) => t.id === active));
  const [startIndex] = useState(index);

  const slotRef = useRef<HTMLSpanElement>(null);
  const dropRef = useRef<HTMLSpanElement>(null);
  const m = useRef({ x: index, v: 0, q: 0, qv: 0, target: index, holdUntil: 0, last: 0, raf: 0 });

  useEffect(() => {
    const s = m.current;
    const paint = (sx: number, sy: number) => {
      if (slotRef.current) slotRef.current.style.transform = `translateX(${s.x * 100}%)`;
      if (dropRef.current) dropRef.current.style.transform = `scale(${sx}, ${sy})`;
    };
    const tick = (now: number) => {
      const dt = Math.min((now - (s.last || now - 16)) / 1000, 0.032);
      s.last = now;
      const holding = now < s.holdUntil;
      // Two sub-steps keep the spring stable on slow frames.
      for (let k = 0; k < 2; k++) {
        const h = dt / 2;
        s.v += (holding ? -4 * s.v : K * (s.target - s.x) - C * s.v) * h;
        s.x += s.v * h;
        s.qv += (QK * ((holding ? 1 : 0) - s.q) - QC * s.qv) * h;
        s.q += s.qv * h;
      }
      const stretch = Math.min(Math.abs(s.v) * 0.07, 0.5);
      const rest = !holding && Math.abs(s.target - s.x) < 0.002 && Math.abs(s.v) < 0.02 && Math.abs(s.q) < 0.01;
      if (rest) {
        s.x = s.target;
        s.v = s.q = s.qv = s.raf = 0;
        paint(1, 1);
        return;
      }
      paint(1 + stretch - 0.14 * s.q, 1 - stretch * 0.3 + 0.1 * s.q);
      s.raf = requestAnimationFrame(tick);
    };

    if (s.target !== index) {
      const dir = Math.sign(index - s.x) || 1;
      s.target = index;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cancelAnimationFrame(s.raf);
        s.x = index;
        s.v = s.q = s.qv = s.raf = 0;
        paint(1, 1);
      } else {
        // From rest: squash and lean back first. Mid-flight: keep the speed and turn.
        if (Math.abs(s.v) < 1) {
          s.holdUntil = performance.now() + HOLD_MS;
          s.v -= dir * KICK;
        }
        if (!s.raf) {
          s.last = 0;
          s.raf = requestAnimationFrame(tick);
        }
      }
    }
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [index]);

  const select = (id: string) => {
    if (value === undefined) setOwnValue(id);
    onChange?.(id);
  };

  return (
    <nav aria-label={label} className={className ? `${c} ${className}` : c} style={style}>
      <span className={`${c}-track`} aria-hidden="true">
        <span
          ref={slotRef}
          className={`${c}-slot`}
          style={{ width: `${100 / Math.max(tabs.length, 1)}%`, transform: `translateX(${startIndex * 100}%)` }}
        >
          <span ref={dropRef} className={`${c}-drop`} />
        </span>
      </span>
      <ul className={`${c}-list`}>
        {tabs.map((t, k) => (
          <li key={t.id} className={`${c}-item`}>
            <a
              className={`${c}-tab`}
              href={t.href ?? `#${t.id}`}
              aria-current={k === index ? "page" : undefined}
              onClick={(e) => {
                if (!t.href) e.preventDefault();
                select(t.id);
              }}
            >
              <span className={`${c}-icon`}>{t.icon}</span>
              <span className={`${c}-name`}>{t.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default DropletTabBar;
