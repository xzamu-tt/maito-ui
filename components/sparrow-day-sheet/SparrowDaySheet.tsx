// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import "./SparrowDaySheet.css";
import "../../tokens.css";

export type DayStep = "day" | "week";

export type SparrowDaySheetProps = {
  /** Days from today shown on the top sheet. */
  offset?: number;
  /** How far a tap on the sheet or an arrow key moves. */
  step?: DayStep;
  onOffsetChange?: (offset: number) => void;
  className?: string;
};

type Ghost = { key: number; off: number; mode: "fly" | "land" };

const DAY = 864e5;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

function Face({ base, off }: { base: number | null; off: number }) {
  const d = base === null ? null : new Date(base + off * DAY);
  return (
    <div className={cx("maito-sparrow-day-sheet-face", off === 0 && d !== null && "maito-sparrow-day-sheet-today")} aria-hidden="true">
      <i className="maito-sparrow-day-sheet-band" />
      <span className="maito-sparrow-day-sheet-month">{d ? d.toLocaleDateString("en-US", { month: "short" }) : ""}</span>
      <span className="maito-sparrow-day-sheet-num">{d ? String(d.getDate()).padStart(2, "0") : ""}</span>
      <span className="maito-sparrow-day-sheet-week">{d ? d.toLocaleDateString("en-US", { weekday: "long" }) : ""}</span>
    </div>
  );
}

export function SparrowDaySheet({
  offset: offsetProp = 0,
  step = "day",
  onOffsetChange,
  className,
}: SparrowDaySheetProps) {
  const [base, setBase] = useState<number | null>(null);
  const [offset, setOffset] = useState(Math.round(offsetProp));
  const [face, setFace] = useState(Math.round(offsetProp));
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [moved, setMoved] = useState(false);
  const seq = useRef(0);
  const target = useRef(offset);
  const n = step === "week" ? 7 : 1;

  /* today is read on the client only, so the first render matches the server */
  useEffect(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    setBase(d.getTime());
  }, []);

  const move = (to: number) => {
    if (to === offset) return;
    const forward = to > offset;
    target.current = to;
    setOffset(to);
    setMoved(true);
    onOffsetChange?.(to);
    if (reduced() || base === null) { setGhosts([]); setFace(to); return; }
    const key = ++seq.current;
    if (forward) {
      /* the sheet in view tears away; a sheet still landing is the one in view */
      setGhosts(g => [...g.filter(x => x.mode === "fly"), { key, off: offset, mode: "fly" }]);
      setFace(to);
    } else setGhosts(g => [...g, { key, off: to, mode: "land" }]);
  };

  useEffect(() => {
    const to = Math.round(offsetProp);
    if (to !== offset) move(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offsetProp]);

  const done = (g: Ghost) => {
    setGhosts(list => list.filter(x => x.key !== g.key));
    if (g.mode === "land" && g.key === seq.current) setFace(target.current);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const k: Record<string, number> = { ArrowRight: n, ArrowDown: n, ArrowLeft: -n, ArrowUp: -n, PageDown: 7, PageUp: -7 };
    if (e.key in k) { e.preventDefault(); move(offset + k[e.key]); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); move(offset + n); }
    else if (e.key === "Home") { e.preventDefault(); move(0); }
    else if (e.key === "Escape") e.currentTarget.blur();
  };

  /* the left third lays the previous sheet back, the rest tears forward */
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const back = e.detail > 0 && e.clientX - r.left < r.width / 3;
    move(offset + (back ? -n : n));
  };

  const date = base === null ? null : new Date(base + offset * DAY);
  const spoken = date
    ? `${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}, ${offset === 0 ? "today" : offset > 0 ? `in ${offset} days` : `${-offset} days ago`}`
    : "";

  return (
    <div className={cx("maito-sparrow-day-sheet", className)}>
      <div className="maito-sparrow-day-sheet-pad">
        <div
          className="maito-sparrow-day-sheet-sheet"
          tabIndex={0}
          role="spinbutton"
          aria-label="Day sheet"
          aria-valuenow={offset}
          aria-valuetext={spoken}
          onKeyDown={onKey}
          onClick={onClick}
        >
          <div key={face} className={cx("maito-sparrow-day-sheet-rise", moved && "maito-sparrow-day-sheet-risen")}>
            <Face base={base} off={face} />
          </div>
        </div>
        {ghosts.map(g => (
          <div
            key={g.key}
            className={cx("maito-sparrow-day-sheet-sheet", "maito-sparrow-day-sheet-ghost", `maito-sparrow-day-sheet-${g.mode}`)}
            aria-hidden="true"
            onAnimationEnd={e => { if (e.target === e.currentTarget) done(g); }}
          >
            <Face base={base} off={g.off} />
          </div>
        ))}
      </div>
      <p className="maito-sparrow-day-sheet-sr" aria-live="polite">{moved ? spoken : ""}</p>
    </div>
  );
}
