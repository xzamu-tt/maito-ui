// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import "./ActivityThread.css";
import "../../tokens.css";

const P = "maito-activity-thread-";
const c = (name: string) => P + name;

export type ActivityEvent = {
  id: string;
  /** Minutes since a Monday at 00:00. Drives the weekday and the clock time. */
  at: number;
};

export type ActivityGroup = {
  id: string;
  title: string;
  /** Newest first. */
  events: ActivityEvent[];
};

export type ActivityThreadProps = {
  /** How many bursts of activity the simulated data has. */
  groups?: number;
  /** Seed of the simulated data. */
  seed?: number;
  /** Spread the stitches under the pointer like a magnifier. */
  lens?: boolean;
  /** Each increment drops one new event onto the newest burst. */
  ping?: number;
  /** Your own groups. Replaces the simulated data. */
  data?: ActivityGroup[];
};

/* ---------- simulated data (deterministic) ---------- */

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const TITLES = ["Design review", "Release", "Feedback", "Deploy", "Hotfix", "Merged", "Copy pass", "Approved"];

export function makeActivity(seed: number, count: number): ActivityGroup[] {
  const r = rng(seed * 7919 + 13);
  let cursor = 18 * 1440 + 17 * 60 + 40; // a Friday, 17:40
  const out: ActivityGroup[] = [];
  for (let g = 0; g < count; g++) {
    const dense = g === 0 || r() < 0.5;
    const n = dense ? 18 + Math.floor(r() * 22) : 3 + Math.floor(r() * 5);
    const dur = dense ? 20 + Math.floor(r() * 30) : 70 + Math.floor(r() * 90);
    const end = cursor;
    const start = end - dur;
    const times = [end, start];
    for (let i = 2; i < n; i++) times.push(end - Math.round(Math.pow(r(), dense ? 1.5 : 1) * dur));
    times.sort((a, b) => b - a);
    out.push({
      id: `g${seed}-${g}`,
      title: TITLES[Math.floor(r() * TITLES.length)],
      events: times.map((at, i) => ({ id: `${seed}-${g}-${i}`, at })),
    });
    const gap = r() < 0.35 ? 1440 * (1 + Math.floor(r() * 3)) + Math.floor(r() * 600) : 40 + Math.floor(r() * 300);
    cursor = start - gap;
  }
  return out;
}

/* ---------- time ---------- */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (at: number) => {
  const m = ((at % 1440) + 1440) % 1440;
  return `${DAYS[((Math.floor(at / 1440) % 7) + 7) % 7]} ${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
};

/* ---------- layout: one stitch per event at its real time ---------- */

const EDGE = 28; // empty thread at both ends
const CUT = 64; // height of a compressed quiet stretch
const MIN_GAP = 28;

type Stitch = { id: string; y: number; at: number; g: number; title: string };

function layout(groups: ActivityGroup[]) {
  let y = EDGE;
  const flat: Stitch[] = [];
  groups.forEach((g, gi) => {
    const ev = g.events;
    if (!ev.length) return;
    const end = ev[0].at;
    const start = ev[ev.length - 1].at;
    ev.forEach((e) => flat.push({ id: e.id, y: y + (end - e.at), at: e.at, g: gi, title: g.title }));
    y += end - start;
    const next = groups[gi + 1];
    if (next?.events.length) {
      const gap = start - next.events[0].at;
      y += gap > 120 ? CUT : Math.max(gap, MIN_GAP);
    }
  });
  return { flat, total: y + EDGE };
}

/* ---------- the piece ---------- */

const R = 56; // lens radius
const M = 4; // lens power: 5x spacing at its center
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ActivityThread({ groups: count = 6, seed = 3, lens = true, ping = 0, data }: ActivityThreadProps) {
  const base = useMemo(() => data ?? makeActivity(seed, Math.max(1, Math.min(12, count))), [data, seed, count]);
  const [extra, setExtra] = useState<ActivityEvent[]>([]);
  const [sel, setSel] = useState("");
  const [live, setLive] = useState("");
  const treeRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const mode = useRef<"in" | "ptr" | "kbd" | null>(null);
  const ptrY = useRef(0);
  const arrive = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPing = useRef(ping);
  const pending = useRef(0);
  const say = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevIdx = useRef(0);
  /* touch: a tap opens the lens and a grip beside it walks the events */
  const finger = useRef(false);
  const scrub = useRef<{ y: number; from: number; moved: boolean } | null>(null);
  const [open, setOpen] = useState(false);

  const groups = useMemo(() => {
    if (!extra.length || !base.length) return base;
    const [first, ...rest] = base;
    return [{ ...first, events: [...extra.slice().reverse(), ...first.events] }, ...rest];
  }, [base, extra]);

  const { flat, total } = useMemo(() => layout(groups), [groups]);
  const idx = Math.max(0, flat.findIndex((s) => s.id === sel));
  const cur = flat[idx];

  useEffect(() => setExtra([]), [base]);

  /* the lens: purely visual, painted straight onto the stitches */
  const paint = (py: number | null) => {
    const tree = treeRef.current;
    if (!tree) return;
    const spread = lens && py !== null && !still();
    tree.querySelectorAll<HTMLElement>("[data-y]").forEach((el) => {
      const d = Number(el.dataset.y) - (py ?? 0);
      if (spread && Math.abs(d) < R) {
        const a = Math.abs(d) / R;
        el.style.setProperty("--ly", `${((Math.sign(d) * R * (M + 1) * a) / (M * a + 1) - d).toFixed(1)}px`);
      } else el.style.removeProperty("--ly");
    });
    if (mode.current) tree.setAttribute("data-lens", mode.current === "ptr" ? "ptr" : "in");
    else tree.removeAttribute("data-lens");
    const pill = pillRef.current;
    if (pill) {
      if (py !== null && mode.current !== "kbd") pill.style.setProperty("--ppy", `${py.toFixed(1)}px`);
      else pill.style.removeProperty("--ppy");
    }
  };

  const relax = () => {
    if (arrive.current) clearTimeout(arrive.current);
    mode.current = null;
    setOpen(false);
    paint(null);
  };

  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => {
      if (!treeRef.current?.contains(e.target as Node)) relax();
    };
    document.addEventListener("click", out, true);
    return () => document.removeEventListener("click", out, true);
  }, [open]);

  const select = (next: number) => {
    const s = flat[Math.max(0, Math.min(flat.length - 1, next))];
    if (!s) return;
    mode.current = "kbd";
    setOpen(true);
    setSel(s.id);
    paint(s.y);
  };

  const onPoint = (e: PointerEvent<HTMLDivElement>) => {
    finger.current = e.pointerType !== "mouse";
    const tree = treeRef.current;
    /* a finger landing may be the start of a page scroll: wait for the tap */
    if (finger.current || !tree || !flat.length) return;
    setOpen(false);
    const y = e.clientY - tree.getBoundingClientRect().top;
    ptrY.current = y;
    if (mode.current !== "in" && mode.current !== "ptr") {
      /* arrival springs in, then the lens follows the pointer directly */
      mode.current = "in";
      if (arrive.current) clearTimeout(arrive.current);
      arrive.current = setTimeout(() => {
        if (mode.current !== "in") return;
        mode.current = "ptr";
        treeRef.current?.setAttribute("data-lens", "ptr");
      }, 420);
    }
    paint(y);
    let near = flat[0];
    for (const s of flat) if (Math.abs(s.y - y) < Math.abs(near.y - y)) near = s;
    setSel(near.id);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!cur) return;
    let next = idx;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = idx + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = idx - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = flat.length - 1;
    else if (e.key === "PageDown") next = flat.findIndex((s) => s.g > cur.g);
    else if (e.key === "PageUp") next = flat.findIndex((s) => s.g === Math.max(0, cur.g - (flat[idx - 1]?.g === cur.g ? 0 : 1)));
    else return;
    e.preventDefault();
    if (next < 0) next = flat.length - 1;
    next = Math.min(flat.length - 1, next);
    if (arrive.current) clearTimeout(arrive.current);
    mode.current = "kbd";
    if (next === idx) paint(cur.y);
    else setSel(flat[next].id);
  };

  /* keep the lens on the selection (keyboard) or under the pointer when the thread changes */
  useEffect(() => {
    if (mode.current === "kbd" && cur) paint(cur.y);
    else if (mode.current) paint(ptrY.current);
    else paint(null);
  }, [cur?.y, lens, total]);

  /* the time rolls in the direction of travel */
  useEffect(() => {
    const d = idx - prevIdx.current;
    prevIdx.current = idx;
    if (!d || still()) return;
    timeRef.current?.animate(
      [{ transform: `translateY(${d > 0 ? 45 : -45}%)`, opacity: 0 }, { transform: "translateY(0)", opacity: 1 }],
      { duration: 160, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }, [idx]);

  /* new events from the ping action: the stitch lands, selects itself and the thread ripples */
  useEffect(() => {
    const d = ping - lastPing.current;
    lastPing.current = ping;
    if (d <= 0 || !base.length || !base[0].events.length) return;
    const next = extra.slice();
    for (let i = 0; i < d; i++) {
      const last = next.length ? next[next.length - 1].at : base[0].events[0].at;
      const r = rng(seed * 131 + next.length * 17 + 7);
      next.push({ id: `${P}new-${next.length}`, at: last + 2 + Math.floor(r() * 8) });
    }
    setExtra(next);
    setSel(next[next.length - 1].id);
    pending.current += d;
    if (say.current) clearTimeout(say.current);
    say.current = setTimeout(() => {
      const n = pending.current;
      pending.current = 0;
      setLive(n === 1 ? "1 new event" : `${n} new events`);
    }, 1500);
  }, [ping]);

  useEffect(() => {
    if (!extra.length || still()) return;
    const marks = treeRef.current?.querySelectorAll<HTMLElement>(`.${c("mark")}`);
    marks?.forEach((el, i) => {
      if (i === 0 || i > 14) return;
      el.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(4px)", offset: 0.3 },
          { transform: "translateY(-1.5px)", offset: 0.65 },
          { transform: "translateY(0)" },
        ],
        { duration: 560, delay: 250 + i * 28, easing: "ease-out" },
      );
    });
  }, [extra.length]);

  useEffect(
    () => () => {
      if (arrive.current) clearTimeout(arrive.current);
      if (say.current) clearTimeout(say.current);
    },
    [],
  );

  const fresh = extra.length ? extra[extra.length - 1].id : "";

  return (
    <div className={c("root")}>
      <div
        ref={treeRef}
        className={c("tree")}
        role="slider"
        tabIndex={0}
        aria-label="Activity timeline"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={Math.max(0, flat.length - 1)}
        aria-valuenow={idx}
        aria-valuetext={cur ? `${stamp(cur.at)}, ${cur.title}` : ""}
        style={{ height: total }}
        onKeyDown={onKey}
        onPointerDown={onPoint}
        onPointerMove={onPoint}
        onPointerLeave={(e) => e.pointerType === "mouse" && relax()}
        onPointerCancel={(e) => e.pointerType === "mouse" && relax()}
        onClick={(e) => {
          if (!finger.current) return;
          const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
          let near = 0;
          flat.forEach((s, i) => {
            if (Math.abs(s.y - y) < Math.abs(flat[near].y - y)) near = i;
          });
          select(near);
        }}
        onBlur={() => mode.current === "kbd" && relax()}
      >
        <span className={c("line")} aria-hidden="true" />
        {flat.map((s, i) => (
          <span
            key={s.id}
            className={c("dot")}
            data-on={i === idx || undefined}
            data-y={s.y}
            style={{ "--y": `${s.y}px` } as CSSProperties}
            aria-hidden="true"
          >
            <i className={c("mark") + (s.id === fresh ? " " + c("drop") : "")} />
          </span>
        ))}
        {cur && open && (
          <span
            className={c("grip")}
            style={{ "--py": `${cur.y}px` } as CSSProperties}
            aria-hidden="true"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              scrub.current = { y: e.clientY, from: idx, moved: false };
            }}
            onPointerMove={(e) => {
              e.stopPropagation();
              const g = scrub.current;
              if (!g) return;
              const steps = Math.round((e.clientY - g.y) / 10);
              if (steps) g.moved = true;
              if (g.moved) select(g.from + steps);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              const g = scrub.current;
              scrub.current = null;
              /* a tap steps once: upper half to the previous event, lower half to the next */
              if (!g || g.moved) return;
              const r = e.currentTarget.getBoundingClientRect();
              select(idx + (e.clientY < r.top + r.height / 2 ? -1 : 1));
            }}
            onPointerCancel={() => (scrub.current = null)}
          >
            <span className={c("knob")}>
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path d="M8 9.5 12 5.5l4 4M8 14.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </span>
        )}
        {cur && (
          <span
            ref={pillRef}
            className={c("pill")}
            style={{ "--py": `${cur.y}px` } as CSSProperties}
            aria-hidden="true"
          >
            <span className={c("chip")}>
              <span ref={timeRef} className={c("time")}>
                {stamp(cur.at)}
              </span>
            </span>
          </span>
        )}
      </div>
      <span className={c("sr")} aria-live="polite">
        {live}
      </span>
    </div>
  );
}
