// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useReducer, useRef } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import "./InkWeightCalendar.css";
import "../../tokens.css";

const s = {
  root: "maito-ink-weight-calendar",
  title: "maito-ink-weight-calendar-title",
  value: "maito-ink-weight-calendar-value",
  grid: "maito-ink-weight-calendar-grid",
  head: "maito-ink-weight-calendar-head",
  days: "maito-ink-weight-calendar-days",
  row: "maito-ink-weight-calendar-row",
  day: "maito-ink-weight-calendar-day",
  num: "maito-ink-weight-calendar-num",
  pick: "maito-ink-weight-calendar-pick",
  ring: "maito-ink-weight-calendar-ring",
  sr: "maito-ink-weight-calendar-sr",
};

export type InkEvent = {
  date: Date | string;
  /** Length in minutes. Busy time is what thickens the day's number. */
  minutes?: number;
};

export type InkWeightCalendarProps = {
  events?: InkEvent[];
  /** First month shown. */
  defaultMonth?: Date;
  /** Busy minutes that reach the heaviest weight (900). */
  fullAt?: number;
  weekStartsOn?: 0 | 1;
  locale?: string;
  onChange?: (date: Date | null) => void;
  onMonthChange?: (month: Date) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

export type InkWeightCalendarHandle = { next: () => void; prev: () => void; today: () => void };

type State = { month: number; focus: string; pick: string | null; today: string | null };
type Action =
  | { type: "shift"; by: number }
  | { type: "focus"; iso: string }
  | { type: "today"; iso: string }
  | { type: "pick"; iso: string }
  | { type: "clear" };

const pad = (n: number) => String(n).padStart(2, "0");
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dateOf = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();
const monthOfIso = (iso: string) => monthIndex(dateOf(iso));
const addDays = (iso: string, n: number) => {
  const d = dateOf(iso);
  d.setDate(d.getDate() + n);
  return isoOf(d);
};
const sameDayIn = (iso: string, month: number) => {
  const y = Math.floor(month / 12);
  const m = month % 12;
  const last = new Date(y, m + 1, 0).getDate();
  return isoOf(new Date(y, m, Math.min(dateOf(iso).getDate(), last)));
};
const toIso = (v: Date | string) => (typeof v === "string" ? v.slice(0, 10) : isoOf(v));

const DEFAULT_MONTH = new Date(2026, 11, 1);
const DEFAULT_EVENTS: InkEvent[] = [
  { date: "2026-12-01", minutes: 90 },
  { date: "2026-12-02", minutes: 240 },
  { date: "2026-12-03", minutes: 60 },
  { date: "2026-12-04", minutes: 330 },
  { date: "2026-12-07", minutes: 180 },
  { date: "2026-12-08", minutes: 420 },
  { date: "2026-12-09", minutes: 120 },
  { date: "2026-12-10", minutes: 300 },
  { date: "2026-12-11", minutes: 45 },
  { date: "2026-12-14", minutes: 270 },
  { date: "2026-12-15", minutes: 150 },
  { date: "2026-12-16", minutes: 480 },
  { date: "2026-12-17", minutes: 90 },
  { date: "2026-12-18", minutes: 210 },
  { date: "2026-12-21", minutes: 360 },
  { date: "2026-12-22", minutes: 120 },
  { date: "2026-12-23", minutes: 60 },
  { date: "2026-12-28", minutes: 30 },
  { date: "2026-12-29", minutes: 150 },
  { date: "2026-12-30", minutes: 240 },
];

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "shift": {
      const month = state.month + action.by;
      return { ...state, month, focus: sameDayIn(state.focus, month) };
    }
    case "today":
      return { ...state, today: action.iso };
    case "focus":
      return { ...state, month: monthOfIso(action.iso), focus: action.iso };
    case "pick":
      return { ...state, month: monthOfIso(action.iso), focus: action.iso, pick: action.iso };
    case "clear":
      return { ...state, pick: null };
  }
}

const duration = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`;
};

export const InkWeightCalendar = forwardRef<InkWeightCalendarHandle, InkWeightCalendarProps>(function InkWeightCalendar(
  {
    events = DEFAULT_EVENTS,
    defaultMonth = DEFAULT_MONTH,
    fullAt = 300,
    weekStartsOn = 1,
    locale = "en-US",
    onChange,
    onMonthChange,
    ariaLabel = "Calendar",
    className,
    style,
  },
  ref,
) {
  const [state, dispatch] = useReducer(reducer, undefined, (): State => ({
    month: monthIndex(defaultMonth),
    focus: isoOf(new Date(defaultMonth.getFullYear(), defaultMonth.getMonth(), 1)),
    pick: null,
    today: null,
  }));
  // The clock is read only after mount, so server and first client render agree.
  useEffect(() => dispatch({ type: "today", iso: isoOf(new Date()) }), []);
  const gridRef = useRef<HTMLDivElement>(null);
  const wantFocus = useRef(false);

  useImperativeHandle(
    ref,
    () => ({
      next: () => dispatch({ type: "shift", by: 1 }),
      prev: () => dispatch({ type: "shift", by: -1 }),
      today: () => dispatch({ type: "focus", iso: isoOf(new Date()) }),
    }),
    [],
  );

  const byDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of events) {
      const iso = toIso(e.date);
      map.set(iso, (map.get(iso) ?? 0) + Math.max(0, e.minutes ?? 60));
    }
    return map;
  }, [events]);

  const year = Math.floor(state.month / 12);
  const mon = state.month % 12;
  const first = new Date(year, mon, 1);
  const lead = (first.getDay() - weekStartsOn + 7) % 7;
  const days = useMemo(() => Array.from({ length: 42 }, (_, i) => isoOf(new Date(year, mon, 1 - lead + i))), [year, mon, lead]);

  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(2024, 0, 7 + weekStartsOn + i);
        return { short: d.toLocaleDateString(locale, { weekday: "narrow" }), long: d.toLocaleDateString(locale, { weekday: "long" }) };
      }),
    [locale, weekStartsOn],
  );
  const title = `${first.toLocaleDateString(locale, { month: "long" })} ${year}`;

  const pick = state.pick;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const firstPick = useRef(true);
  useEffect(() => {
    if (firstPick.current) {
      firstPick.current = false;
      return;
    }
    onChangeRef.current?.(pick ? dateOf(pick) : null);
  }, [pick]);

  const onMonthRef = useRef(onMonthChange);
  onMonthRef.current = onMonthChange;
  const firstMonth = useRef(true);
  useEffect(() => {
    if (firstMonth.current) {
      firstMonth.current = false;
      return;
    }
    onMonthRef.current?.(new Date(Math.floor(state.month / 12), state.month % 12, 1));
  }, [state.month]);

  useEffect(() => {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-iso="${state.focus}"]`)?.focus({ preventScroll: true });
  }, [state.focus, state.month]);

  const move = useCallback((iso: string) => {
    wantFocus.current = true;
    dispatch({ type: "focus", iso });
  }, []);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const f = state.focus;
    const col = (dateOf(f).getDay() - weekStartsOn + 7) % 7;
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -col, End: 6 - col };
    if (e.key in steps) {
      e.preventDefault();
      move(addDays(f, steps[e.key]));
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      wantFocus.current = true;
      dispatch({ type: "shift", by: e.key === "PageDown" ? 1 : -1 });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      dispatch({ type: "pick", iso: f });
    } else if (e.key === "Escape" && pick) {
      e.preventDefault();
      dispatch({ type: "clear" });
    }
  };

  /* A sideways flick changes the month; up and down stays with the page. */
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const onDown = (e: ReactPointerEvent) => {
    swipe.current = e.pointerType === "mouse" || !e.isPrimary ? null : { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onUp = (e: ReactPointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from || from.id !== e.pointerId) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.5) dispatch({ type: "shift", by: dx < 0 ? 1 : -1 });
  };
  // The finger covers the picked day, so its date and busy time also show up top.
  const picked = pick
    ? `${dateOf(pick).toLocaleDateString(locale, { month: "short", day: "numeric" })} · ${byDay.get(pick) ? duration(byDay.get(pick)!) : "free"}`
    : "";

  const at = pick ? days.indexOf(pick) : -1;
  const weeks = Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7));

  return (
    <div className={className ? `${s.root} ${className}` : s.root} style={style}>
      <div className={s.title} aria-hidden="true">
        {title}
        <span className={s.value}>{picked}</span>
      </div>
      <div ref={gridRef} className={s.grid} role="grid" aria-label={`${ariaLabel}, ${title}`} onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        <div className={s.head} role="row">
          {weekdays.map((w, i) => (
            <span key={i} role="columnheader" aria-label={w.long}>
              <span aria-hidden="true">{w.short}</span>
            </span>
          ))}
        </div>
        <div key={state.month} className={s.days} role="rowgroup">
          {at >= 0 && (
            <span
              className={s.pick}
              aria-hidden="true"
              style={{ ["--iwc-c" as string]: at % 7, ["--iwc-r" as string]: Math.floor(at / 7) }}
            >
              <span key={pick} className={s.ring} />
            </span>
          )}
          {weeks.map((week, w) => (
            <div key={w} role="row" className={s.row}>
              {week.map((iso, c) => {
                const minutes = byDay.get(iso) ?? 0;
                const outside = monthOfIso(iso) !== state.month;
                const weight = outside ? 100 : Math.round(100 + 800 * Math.min(1, minutes / Math.max(1, fullAt)));
                const date = dateOf(iso);
                return (
                  <div
                    key={iso}
                    role="gridcell"
                    data-iso={iso}
                    className={s.day}
                    tabIndex={iso === state.focus ? 0 : -1}
                    aria-selected={iso === pick}
                    aria-label={`${date.toLocaleDateString(locale, { month: "long", day: "numeric" })}, ${minutes ? duration(minutes) : "free"}`}
                    aria-current={iso === state.today ? "date" : undefined}
                    data-outside={outside || undefined}
                    data-picked={iso === pick || undefined}
                    data-today={iso === state.today || undefined}
                    style={{ ["--iwc-w" as string]: weight, ["--iwc-i" as string]: w + c }}
                    onClick={() => dispatch({ type: "pick", iso })}
                  >
                    <span className={s.num} aria-hidden="true">
                      {date.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <span className={s.sr} aria-live="polite">
        {title}
      </span>
    </div>
  );
});

export default InkWeightCalendar;
