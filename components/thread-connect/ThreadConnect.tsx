// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./ThreadConnect.css";
import "../../tokens.css";

const s = {
  root: "maito-thread-connect",
  thread: "maito-thread-connect-thread",
  line: "maito-thread-connect-line",
  stopA: "maito-thread-connect-stop-a",
  stopB: "maito-thread-connect-stop-b",
  stopC: "maito-thread-connect-stop-c",
  grid: "maito-thread-connect-grid",
  cell: "maito-thread-connect-cell",
  node: "maito-thread-connect-node",
  icon: "maito-thread-connect-icon",
  sr: "maito-thread-connect-sr",
};

export type ThreadIconName = "calendar" | "payments" | "mail" | "chat" | "files" | "analytics";

export type ThreadTool = {
  id: string;
  name: string;
  /** A built-in icon name or your own node. */
  icon?: ThreadIconName | ReactNode;
};

export type ThreadConnectProps = {
  tools?: ThreadTool[];
  /** Ids connected on mount, in the order the thread passes them. */
  defaultConnected?: string[];
  /** Number of tools connected. When it changes, tools connect in order or the last ones disconnect. */
  connected?: number;
  onConnect?: (id: string) => void;
  onDisconnect?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

type Pt = { x: number; y: number };
type Geo = { w: number; h: number; at: Record<string, Pt> };

const STIFF = 150;
const DAMP = 21;

export const DEMO_TOOLS: ThreadTool[] = [
  { id: "calendar", name: "Calendar", icon: "calendar" },
  { id: "payments", name: "Payments", icon: "payments" },
  { id: "mail", name: "Mail", icon: "mail" },
  { id: "chat", name: "Chat", icon: "chat" },
  { id: "files", name: "Files", icon: "files" },
  { id: "analytics", name: "Analytics", icon: "analytics" },
];

const ICONS: Record<ThreadIconName, ReactNode> = {
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="3" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  payments: (
    <>
      <rect x="3" y="6" width="18" height="12.5" rx="3" />
      <path d="M3 10.5h18M7 15h4" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13.5" rx="3" />
      <path d="m4 7.5 8 6 8-6" />
    </>
  ),
  chat: <path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5V17.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />,
  files: <path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" />,
  analytics: <path d="M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6" />,
};

type Seg = [Pt, Pt, Pt, Pt];

/** Every point leaves and arrives horizontally, so adding a point never reshapes the thread already drawn. */
function segments(points: Pt[]) {
  const out: Seg[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const k = b.x < a.x ? dist * 0.3 + 40 : dist * 0.42 + 12;
    out.push([a, { x: a.x + k, y: a.y }, { x: b.x - k, y: b.y }, b]);
  }
  return out;
}

function cubicLength([a, b, c, d]: Seg) {
  let len = 0;
  let prev = a;
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    const p = {
      x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
      y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
    };
    len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
}

function threadPath(geo: Geo, order: string[]) {
  const points = [{ x: 0, y: geo.h / 2 }, ...order.filter((id) => geo.at[id]).map((id) => geo.at[id])];
  const segs = segments(points);
  const f = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  const d = `M${f(points[0])}` + segs.map(([, b, c, e]) => ` C${f(b)} ${f(c)} ${f(e)}`).join("");
  const lengths = [0];
  segs.forEach((seg, i) => lengths.push(lengths[i] + cubicLength(seg)));
  return { d, lengths };
}

export function ThreadConnect({
  tools = DEMO_TOOLS,
  defaultConnected = ["calendar", "payments", "files"],
  connected = 3,
  onConnect,
  onDisconnect,
  ariaLabel = "Integrations",
  className,
  style,
}: ThreadConnectProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const lineRef = useRef<SVGPathElement>(null);
  const reduced = useRef(false);

  const initial = defaultConnected.filter((id) => tools.some((t) => t.id === id));
  /** `order` is what the user chose; `shown` is the order the drawn thread follows while it catches up. */
  const [order, setOrder] = useState<string[]>(initial);
  const [shown, setShown] = useState<string[]>(initial);
  const [reached, setReached] = useState(0);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [live, setLive] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reduced.current = mq.matches;
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const at: Record<string, Pt> = {};
      for (const t of tools) {
        const el = cellRefs.current[t.id];
        if (el) at[t.id] = { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
      }
      setGeo({ w: root.clientWidth, h: root.clientHeight, at });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [tools]);

  useEffect(() => {
    if (!geo || live) return;
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setLive(true)));
    return () => cancelAnimationFrame(raf);
  }, [geo, live]);

  const path = useMemo(() => (geo ? threadPath(geo, shown) : null), [geo, shown]);

  /* The thread length is a spring: a new target mid-flight keeps the current position and velocity. */
  const sim = useRef({ cur: 0, v: 0, target: 0, last: 0, raf: 0, swap: false, geo: null as Geo | null });
  const lengths = useRef<number[]>([0]);
  const want = useRef(order);
  want.current = order;

  const paint = useCallback(() => {
    const el = lineRef.current;
    if (!el) return;
    const cur = sim.current.cur;
    el.style.strokeDasharray = `${cur.toFixed(1)} 99999`;
    el.style.visibility = cur < 0.5 ? "hidden" : "visible";
    const L = lengths.current;
    let n = 0;
    for (let i = 1; i < L.length; i++) if (cur >= L[i] - 3) n = i;
    setReached(n);
  }, []);

  const tick = useCallback(
    (now: number) => {
      const st = sim.current;
      const dt = Math.min(0.032, (now - st.last) / 1000);
      st.last = now;
      st.v += (STIFF * (st.target - st.cur) - DAMP * st.v) * dt;
      st.cur = Math.max(0, Math.min(lengths.current[lengths.current.length - 1], st.cur + st.v * dt));
      const retracted = st.swap && st.cur <= st.target + 1;
      const settled = Math.abs(st.target - st.cur) < 0.4 && Math.abs(st.v) < 4;
      if (settled) {
        st.cur = st.target;
        st.v = 0;
      }
      paint();
      if (retracted || settled) {
        st.raf = 0;
        if (st.swap) setShown(want.current);
        return;
      }
      st.raf = requestAnimationFrame(tick);
    },
    [paint],
  );

  useLayoutEffect(() => {
    if (!geo || !path) return;
    const st = sim.current;
    let k = 0;
    while (k < shown.length && k < order.length && shown[k] === order[k]) k++;
    if (k === shown.length && order.length > k) {
      setShown(order);
      return;
    }
    lengths.current = path.lengths;
    st.target = path.lengths[Math.min(k, path.lengths.length - 1)];
    st.swap = k < shown.length;
    if (st.geo !== geo || reduced.current) {
      st.geo = geo;
      cancelAnimationFrame(st.raf);
      st.raf = 0;
      st.cur = st.target;
      st.v = 0;
      paint();
      if (st.swap) setShown(order);
    } else if (!st.raf) {
      st.last = performance.now();
      st.raf = requestAnimationFrame(tick);
    }
  }, [geo, path, order, shown, paint, tick]);
  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const firstWant = useRef(true);
  useEffect(() => {
    if (firstWant.current) {
      firstWant.current = false;
      return;
    }
    const n = Math.max(0, Math.min(tools.length, Math.round(connected)));
    setOrder((o) =>
      n > o.length ? [...o, ...tools.map((t) => t.id).filter((id) => !o.includes(id))].slice(0, n) : o.slice(0, n),
    );
  }, [connected, tools]);

  const toggle = (t: ThreadTool) => {
    const on = order.includes(t.id);
    const next = on ? order.filter((id) => id !== t.id) : [...order, t.id];
    setOrder(next);
    setMessage(`${t.name} ${on ? "disconnected" : "connected"}. ${next.length} of ${tools.length}.`);
    if (on) onDisconnect?.(t.id);
    else onConnect?.(t.id);
  };

  const grad = `${uid}-aurora`;

  return (
    <div
      ref={rootRef}
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      data-live={live ? "" : undefined}
      role="group"
      aria-label={ariaLabel}
    >
      <svg className={s.thread} viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : "0 0 1 1"} aria-hidden="true">
        <defs>
          <linearGradient id={grad} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={geo?.w ?? 1} y2="0">
            <stop className={s.stopA} offset="0" stopOpacity="0" />
            <stop className={s.stopA} offset=".14" />
            <stop className={s.stopB} offset=".55" />
            <stop className={s.stopC} offset="1" />
          </linearGradient>
        </defs>
        {path && <path ref={lineRef} className={s.line} d={path.d} stroke={`url(#${grad})`} />}
      </svg>

      <ul className={s.grid}>
        {tools.map((t) => {
          const on = order.includes(t.id);
          const lit = on && shown.indexOf(t.id) > -1 && shown.indexOf(t.id) < reached;
          const icon = typeof t.icon === "string" && t.icon in ICONS ? ICONS[t.icon as ThreadIconName] : t.icon;
          return (
            <li
              key={t.id}
              ref={(el) => {
                cellRefs.current[t.id] = el;
              }}
              className={s.cell}
            >
              <button
                type="button"
                className={s.node}
                data-on={lit ? "" : undefined}
                data-pending={on && !lit ? "" : undefined}
                aria-pressed={on}
                aria-label={t.name}
                onClick={() => toggle(t)}
              >
                <span className={s.icon} aria-hidden="true">
                  {typeof icon === "string" || !icon ? null : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      {icon}
                    </svg>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={s.sr} aria-live="polite">
        {message}
      </div>
    </div>
  );
}

export default ThreadConnect;
