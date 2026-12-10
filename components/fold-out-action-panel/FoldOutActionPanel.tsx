// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./FoldOutActionPanel.css";
import "../../tokens.css";

const c = "maito-fold-out-action-panel";

export type FoldAction = {
  id: string;
  label: string;
};

export type FoldOutActionPanelProps = {
  /** The rows of the panel, top to bottom */
  actions?: FoldAction[];
  defaultOpen?: boolean;
  onAction?: (id: string) => void;
};

export const DEFAULT_ACTIONS: FoldAction[] = [
  { id: "duplicate", label: "Duplicate" },
  { id: "rename", label: "Rename" },
  { id: "link", label: "Copy link" },
  { id: "share", label: "Share" },
  { id: "archive", label: "Archive" },
];

const CONFIRM_MS = 300;

export function FoldOutActionPanel({ actions = DEFAULT_ACTIONS, defaultOpen = false, onAction }: FoldOutActionPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [active, setActive] = useState(-1);
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(-1);
  const [said, setSaid] = useState("");
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const focusOnOpen = useRef(false);
  const n = actions.length;

  const point = (i: number) => {
    setActive(i);
    if (i >= 0) setAt(i);
  };
  const show = (focus: boolean) => {
    clearTimeout(timer.current);
    focusOnOpen.current = focus;
    setDone(-1);
    setSaid("");
    point(focus ? 0 : -1);
    setOpen(true);
  };
  const close = (refocus: boolean) => {
    clearTimeout(timer.current);
    setOpen(false);
    setActive(-1);
    if (refocus) trigger.current?.focus();
  };

  useEffect(() => {
    setOpen(defaultOpen);
  }, [defaultOpen]);

  useEffect(() => {
    if (open && focusOnOpen.current && active >= 0) items.current[active]?.focus();
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (i: number) => {
    if (done >= 0) return;
    const a = actions[i];
    const refocus = root.current?.contains(document.activeElement) ?? false;
    point(i);
    setDone(i);
    setSaid(`${a.label} done`);
    onAction?.(a.id);
    timer.current = window.setTimeout(() => close(refocus), CONFIRM_MS);
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const from = active < 0 ? -1 : active;
    focusOnOpen.current = true;
    if (e.key === "ArrowDown") point((from + 1) % n);
    else if (e.key === "ArrowUp") point((Math.max(from, 0) - 1 + n) % n);
    else if (e.key === "Home") point(0);
    else if (e.key === "End") point(n - 1);
    else if (e.key === "Escape" || e.key === "Tab") close(true);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className={`${c}${open ? ` ${c}-open` : ""}`} style={{ "--foap-n": n } as CSSProperties}>
      <button
        ref={trigger}
        type="button"
        className={`${c}-trigger`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={e => (open ? close(false) : show(e.detail === 0))}
        onKeyDown={e => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            show(true);
          }
        }}
      >
        Actions
        <svg className={`${c}-chevron`} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>

      <div
        id={menuId}
        className={`${c}-panel`}
        role="menu"
        aria-label="Actions"
        inert={!open || undefined}
        onKeyDown={onMenuKey}
        onPointerLeave={() => done < 0 && setActive(-1)}
      >
        <span
          className={`${c}-glide${active >= 0 || done >= 0 ? ` ${c}-glide-on` : ""}${done >= 0 ? ` ${c}-glide-done` : ""}`}
          style={{ "--foap-at": at } as CSSProperties}
          aria-hidden="true"
        />
        {actions.map((a, i) => (
          <button
            key={a.id}
            ref={el => {
              items.current[i] = el;
            }}
            type="button"
            role="menuitem"
            tabIndex={i === Math.max(active, 0) ? 0 : -1}
            className={`${c}-item${done === i ? ` ${c}-item-done` : ""}`}
            style={{ "--foap-i": i } as CSSProperties}
            onPointerEnter={() => done < 0 && point(i)}
            onFocus={() => done < 0 && active !== i && point(i)}
            onClick={() => run(i)}
          >
            <span className={`${c}-label`}>{a.label}</span>
            <svg className={`${c}-check`} viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8.5 6.5 11.5 12.5 5" />
            </svg>
          </button>
        ))}
      </div>
      <span className={`${c}-sr`} aria-live="polite">
        {said}
      </span>
    </div>
  );
}

export default FoldOutActionPanel;
