// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./DayBudgetRibbon.css";
import "../../tokens.css";

export type DayBudgetRibbonProps = {
  /** Daily goal in hours. */
  goal?: number;
  /** Current time of day in hours (14.5 is 14:30). */
  now?: number;
  /** Bump to log 15 more minutes. */
  add?: number;
  /** Bump to remove the last 15 minutes. */
  remove?: number;
  /** Time already logged, as [first 15-minute cell, number of cells] runs. */
  logged?: LoggedRun[];
};

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const N = 96, STEP = 15, DAY = N * STEP;
/* simulated log: [first cell, cells] */
export type LoggedRun = [number, number];
export const DEFAULT_LOGGED: LoggedRun[] = [[36, 6], [43, 7], [56, 4], [64, 6]];

const pad = (n: number) => String(n).padStart(2, "0");
const hm = (cell: number) => `${pad(Math.floor((cell * STEP) / 60) % 24)}:${pad((cell * STEP) % 60)}`;
const short = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h` : "") + (m % 60 ? `${m >= 60 ? " " : ""}${m % 60} min` : "");

function derive(used: boolean[], nowIdx: number, goalCells: number) {
  const count = used.filter(Boolean).length;
  /* 1 = planned cell, 2 = the cell that reaches the goal */
  const plan = Array<number>(N).fill(0);
  let left = goalCells - count;
  for (let i = nowIdx + 1; i < N && left > 0; i++) {
    if (used[i]) continue;
    plan[i] = --left === 0 ? 2 : 1;
  }
  const runOf = (i: number): [number, number] => {
    if (!used[i]) return [i, i];
    let a = i, b = i;
    while (a > 0 && used[a - 1]) a--;
    while (b < N - 1 && used[b + 1]) b++;
    return [a, b];
  };
  return { plan, count, runOf };
}

export function DayBudgetRibbon({ goal = 8, now = 14.5, add = 0, remove = 0, logged = DEFAULT_LOGGED }: DayBudgetRibbonProps) {
  const goalCells = Math.max(1, Math.round(goal * 4));
  const nowMin = Math.max(0, Math.min(DAY - 1, Math.round(now * 60)));
  const nowIdx = Math.min(N - 1, Math.floor(nowMin / STEP));

  const [used, setUsed] = useState<boolean[]>(() => {
    const c = Array<boolean>(N).fill(false);
    logged.forEach(([s, len]) => { for (let i = s; i < s + len; i++) if (i <= nowIdx) c[i] = true; });
    return c;
  });
  const [cursor, setCursor] = useState<number | null>(null);
  const [popped, setPopped] = useState(-1);
  const [said, setSaid] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const cellsRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const tipShown = useRef(false);

  const d = derive(used, nowIdx, goalCells);
  const lastUsed = () => used.lastIndexOf(true);
  const nextFree = () => {
    const t = lastUsed() < 0 ? nowIdx : lastUsed() + 1;
    if (t <= nowIdx && !used[t]) return t;
    for (let i = nowIdx; i >= 0; i--) if (!used[i] && (used[i - 1] || used[i + 1])) return i;
    return -1;
  };

  const change = (next: boolean[], at: number, up: boolean) => {
    const count = d.count + (up ? 1 : -1);
    setUsed(next);
    setPopped(up ? at : -1);
    setSaid(up && count === goalCells ? "Goal reached" : `${short(count * STEP) || "0 min"} logged`);
  };

  const lastAdd = useRef(add), lastRemove = useRef(remove);
  useEffect(() => {
    if (add === lastAdd.current) return;
    lastAdd.current = add;
    const t = nextFree();
    if (t < 0) return;
    const next = used.slice();
    next[t] = true;
    change(next, t, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [add]);
  useEffect(() => {
    if (remove === lastRemove.current) return;
    lastRemove.current = remove;
    const last = lastUsed();
    if (last < 0) return;
    const next = used.slice();
    next[last] = false;
    change(next, last, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remove]);

  /* the tooltip sits over the middle of the run and glides from where it is */
  useLayoutEffect(() => {
    const tip = tipRef.current, wrap = wrapRef.current;
    if (!tip || !wrap || cursor === null) { tipShown.current = false; return; }
    const [a, b] = d.runOf(cursor);
    const w = wrap.clientWidth, tw = tip.offsetWidth;
    const x = Math.max(0, Math.min(w - tw, ((a + b + 1) / 2 / N) * w - tw / 2));
    tip.style.setProperty("--dbr-x", `${x}px`);
    if (!tipShown.current) {
      /* first show: appear in place, do not slide in from the left edge */
      tip.style.transition = "none";
      void tip.offsetWidth;
      tip.style.transition = "";
    }
    tipShown.current = true;
  });

  useEffect(() => {
    if (cursor === null) return;
    const out = (e: globalThis.PointerEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setCursor(null); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [cursor]);

  const cellAt = (e: PointerEvent) => {
    const r = cellsRef.current?.getBoundingClientRect();
    if (!r) return 0;
    const i = Math.max(0, Math.min(N - 1, Math.floor(((e.clientX - r.left) / r.width) * N)));
    if (e.pointerType === "mouse" || used[i]) return i;
    /* a cell is a few px wide: a finger that lands just beside a run picks the run */
    for (let k = 1; k <= 3; k++) {
      if (used[i - k]) return i - k;
      if (used[i + k]) return i + k;
    }
    return i;
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { setCursor(null); return; }
    let i = cursor ?? nowIdx;
    if (e.key === "Home") i = 0;
    else if (e.key === "End") i = N - 1;
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const step = e.key === "ArrowRight" ? 1 : -1;
      if (e.shiftKey) {
        const [a, b] = d.runOf(i);
        let j = step > 0 ? b + 1 : a - 1;
        while (j >= 0 && j < N && !used[j]) j += step;
        if (j >= 0 && j < N) i = step > 0 ? j : d.runOf(j)[0];
      } else i = Math.max(0, Math.min(N - 1, i + step));
    } else return;
    e.preventDefault();
    setCursor(i);
  };

  /* what the tooltip says about the cell under the cursor */
  let tip = { value: "", detail: "", aria: "No selection" };
  if (cursor !== null) {
    const i = cursor;
    if (used[i]) {
      const [a, b] = d.runOf(i);
      const dur = short((b - a + 1) * STEP);
      tip = { value: `${hm(a)} – ${hm(b + 1)}`, detail: dur, aria: `${hm(a)} to ${hm(b + 1)}, ${dur}` };
    } else if (i === nowIdx) {
      const t = `${pad(Math.floor(nowMin / 60))}:${pad(nowMin % 60)}`;
      tip = { value: t, detail: "Now", aria: `${t}, now` };
    } else {
      const detail = d.plan[i] === 2 ? "Goal" : d.plan[i] ? "Planned" : "Free";
      tip = { value: hm(i), detail, aria: `${hm(i)}, ${detail.toLowerCase()}` };
    }
  }

  const hot = cursor === null ? [-1, -1] : d.runOf(cursor);

  return (
    <div ref={wrapRef} className="maito-day-budget-ribbon">
      <div
        className="maito-day-budget-ribbon-ribbon"
        role="slider"
        tabIndex={0}
        aria-label="Day timeline"
        aria-valuemin={0}
        aria-valuemax={N - 1}
        aria-valuenow={cursor ?? nowIdx}
        aria-valuetext={tip.aria}
        onPointerMove={(e) => setCursor(cellAt(e))}
        onPointerDown={(e) => setCursor(cellAt(e))}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setCursor(null); }}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible") && cursor === null) setCursor(nowIdx); }}
        onPointerCancel={() => setCursor(null)}
        onBlur={() => setCursor(null)}
        onKeyDown={onKey}
      >
        <div ref={cellsRef} className="maito-day-budget-ribbon-cells" aria-hidden="true">
          {used.map((u, i) => {
            const h = i >= hot[0] && i <= hot[1];
            const cls = [
              "maito-day-budget-ribbon-cell",
              u && "maito-day-budget-ribbon-u",
              i > nowIdx && "maito-day-budget-ribbon-f",
              d.plan[i] > 0 && "maito-day-budget-ribbon-p",
              h && "maito-day-budget-ribbon-h",
              u && !used[i - 1] && "maito-day-budget-ribbon-rs",
              u && !used[i + 1] && "maito-day-budget-ribbon-re",
              popped === i && "maito-day-budget-ribbon-pop",
            ].filter(Boolean).join(" ");
            /* the lift spreads out from the cell under the pointer, 25 ms a cell */
            const style: Vars | undefined = h && cursor !== null
              ? { "--dbr-n": hot[1] - hot[0] + 1, "--dbr-k": i - hot[0], transitionDelay: `${Math.min(8, Math.abs(i - cursor)) * 25}ms` }
              : undefined;
            return <div key={i} className={cls} style={style} onAnimationEnd={() => { if (popped === i) setPopped(-1); }} />;
          })}
        </div>
        <div className="maito-day-budget-ribbon-pin" aria-hidden="true" style={{ "--dbr-now": nowMin / DAY } as Vars} />
      </div>
      <div ref={tipRef} className={`maito-day-budget-ribbon-tip${cursor !== null ? " maito-day-budget-ribbon-show" : ""}`} aria-hidden="true">
        <span className="maito-day-budget-ribbon-v">{tip.value}</span>
        <span className="maito-day-budget-ribbon-dt">{tip.detail}</span>
      </div>
      <p className="maito-day-budget-ribbon-sr" aria-live="polite">{said}</p>
    </div>
  );
}
