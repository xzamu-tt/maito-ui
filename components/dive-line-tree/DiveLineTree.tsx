// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./DiveLineTree.css";
import "../../tokens.css";

const p = "maito-dive-line-tree";
const ROOT = "__lead";
const TOP = 30;
const GAP = 68;
const HALF = 17;
/* below this width the tree stacks into one indented column */
const NARROW = 520;
const ROW = 48;
const INDENT = 24;

export type DiveAgentState = "queued" | "running" | "done";

export type DiveAgent = {
  id: string;
  label: string;
  steps: number;
  done: number;
  state: DiveAgentState;
  children?: DiveAgent[];
};

export type DiveLineTreeProps = {
  task?: string;
  agents?: DiveAgent[];
  label?: string;
  className?: string;
};

export const SAMPLE: DiveAgent[] = [
  {
    id: "sales", label: "Find Q3 sales", steps: 4, done: 2, state: "running",
    children: [
      { id: "crm", label: "Query CRM", steps: 3, done: 3, state: "done",
        children: [{ id: "rows", label: "Export rows", steps: 2, done: 1, state: "running" }] },
      { id: "sheet", label: "Open sheet", steps: 3, done: 3, state: "done" },
    ],
  },
  {
    id: "charts", label: "Build charts", steps: 3, done: 0, state: "queued",
    children: [{ id: "palette", label: "Pick palette", steps: 2, done: 0, state: "queued" }],
  },
];

type Node = {
  a: DiveAgent;
  depth: number;
  parent: string;
  ancestors: string[];
  kids: number;
  pos: number;
  size: number;
  x: number;
  y: number;
  room: number;
};

function layout(agents: DiveAgent[], width: number) {
  const nodes: Node[] = [];
  const leaves = (list: DiveAgent[]): number =>
    list.reduce((n, a) => n + (a.children?.length ? leaves(a.children) : 1), 0);
  const total = Math.max(1, leaves(agents));
  let leaf = 0;
  const place = (list: DiveAgent[], depth: number, parent: string, ancestors: string[]): number[] =>
    list.map((a, pos) => {
      const node: Node = { a, depth, parent, ancestors, kids: 0, pos, size: list.length, x: 0, room: 0, y: TOP + depth * GAP };
      nodes.push(node);
      if (a.children?.length) {
        const before = nodes.length;
        const xs = place(a.children, depth + 1, a.id, [...ancestors, a.id]);
        node.kids = nodes.length - before;
        node.x = xs.reduce((s, v) => s + v, 0) / xs.length;
      } else {
        node.x = ((leaf++ + 0.5) * width) / total;
      }
      return node.x;
    });
  place(agents, 1, ROOT, [ROOT]);
  for (const n of nodes) {
    const half = nodes.reduce(
      (h, o) => (o !== n && o.depth === n.depth ? Math.min(h, Math.abs(o.x - n.x) / 2 - 4) : h),
      Math.min(n.x, width - n.x) - 4,
    );
    n.room = Math.max(0, Math.floor(half * 2));
  }
  const depth = nodes.reduce((m, n) => Math.max(m, n.depth), 0);
  return { nodes, height: TOP * 2 + depth * GAP };
}

type UiState = { collapsed: string[]; touched: string[]; focus: string };
type UiEvent = { type: "expand"; id: string; open: boolean } | { type: "focus"; id: string };

function reduce(s: UiState, e: UiEvent): UiState {
  if (e.type === "focus") return s.focus === e.id ? s : { ...s, focus: e.id };
  if (e.open !== s.collapsed.includes(e.id)) return s;
  return {
    ...s,
    collapsed: e.open ? s.collapsed.filter((c) => c !== e.id) : [...s.collapsed, e.id],
    touched: s.touched.includes(e.id) ? s.touched : [...s.touched, e.id],
  };
}

function describe(a: DiveAgent) {
  return a.state === "running" ? `Step ${a.done + 1} of ${a.steps}` : `${a.done} of ${a.steps} steps`;
}

function markKind(a: DiveAgent, i: number) {
  if (i < a.done) return "done";
  return i === a.done && a.state === "running" ? "now" : "todo";
}

function elbow(x0: number, y0: number, x1: number, y1: number) {
  return `M${x0} ${y0}L${x0} ${y1 - 8}Q${x0} ${y1} ${x0 + 8} ${y1}L${x1} ${y1}`;
}

function rope(x0: number, y0: number, x1: number, y1: number) {
  const m = (y0 + y1) / 2;
  return `M${x0} ${y0}C${x0} ${m} ${x1} ${m} ${x1} ${y1}`;
}

export function DiveLineTree({
  task = "Prepare the quarterly report",
  agents = SAMPLE,
  label = "Agent tree",
  className,
}: DiveLineTreeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLDivElement>());
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState("");
  const [ui, send] = useReducer(reduce, { collapsed: [], touched: [], focus: ROOT });

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.round(el.clientWidth)));
    ro.observe(el);
    setWidth(Math.round(el.clientWidth));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width || ready) return;
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, [width, ready]);

  const { nodes, height: treeHeight } = useMemo(() => layout(agents, Math.max(width, 1)), [agents, width]);
  const byId = useMemo(() => new Map(nodes.map((n) => [n.a.id, n])), [nodes]);

  const hiddenBy = (n: Node) => n.ancestors.find((id) => ui.collapsed.includes(id));
  const visible = [ROOT, ...nodes.filter((n) => !hiddenBy(n)).map((n) => n.a.id)];
  const narrow = width > 0 && width < NARROW;
  /* stacked: x is the left edge, y the row among the visible nodes; height stays put when folding */
  const height = narrow ? (nodes.length + 1) * ROW : treeHeight;
  const spot = (id: string) => {
    if (!narrow) return id === ROOT ? { x: width / 2, y: TOP } : byId.get(id)!;
    const depth = id === ROOT ? 0 : byId.get(id)!.depth;
    return { x: depth * INDENT, y: visible.indexOf(id) * ROW + ROW / 2 };
  };

  const focusItem = (id: string) => {
    send({ type: "focus", id });
    items.current.get(id)?.focus();
  };

  const kidsOf = (id: string) => (id === ROOT ? nodes.length : byId.get(id)?.kids ?? 0);
  const nameOf = (id: string) => (id === ROOT ? task : byId.get(id)?.a.label ?? "");

  const setOpen = (id: string, open: boolean) => {
    const kids = kidsOf(id);
    if (!kids) return;
    send({ type: "expand", id, open });
    setLive(open ? `${nameOf(id)} expanded` : `${nameOf(id)} folded, ${kids} hidden`);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const id = ui.focus;
    const i = visible.indexOf(id);
    const n = byId.get(id);
    const hasKids = kidsOf(id) > 0;
    const open = hasKids && !ui.collapsed.includes(id);
    const go = (target: string | undefined) => target && focusItem(target);
    switch (e.key) {
      case "ArrowDown": go(visible[i + 1]); break;
      case "ArrowUp": go(visible[i - 1]); break;
      case "Home": go(visible[0]); break;
      case "End": go(visible[visible.length - 1]); break;
      case "ArrowRight":
        if (hasKids && !open) setOpen(id, true);
        else if (open) go(visible[i + 1]);
        break;
      case "ArrowLeft":
        if (open) setOpen(id, false);
        else if (n) go(n.parent);
        break;
      case "Enter":
      case " ":
        setOpen(id, !open);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const item = (id: string, name: string, kids: number, a?: DiveAgent, n?: Node) => {
    const owner = n ? hiddenBy(n) : undefined;
    const at = spot(owner ?? id);
    const closed = kids > 0 && ui.collapsed.includes(id);
    return (
      <div
        key={id}
        ref={(el) => { if (el) items.current.set(id, el); else items.current.delete(id); }}
        role="treeitem"
        aria-level={n ? n.depth + 1 : 1}
        aria-setsize={n?.size}
        aria-posinset={n ? n.pos + 1 : undefined}
        aria-expanded={kids ? !closed : undefined}
        aria-selected={ui.focus === id}
        aria-hidden={owner ? true : undefined}
        aria-label={a ? `${name}, ${a.state}` : name}
        aria-description={a ? describe(a) : undefined}
        tabIndex={!owner && ui.focus === id ? 0 : -1}
        className={`${p}-node`}
        data-state={a?.state}
        data-kids={kids > 0 || undefined}
        data-gone={owner ? true : undefined}
        data-fold={ui.touched.includes(id) ? (closed ? "in" : "out") : undefined}
        style={{
          transform: `translate(${at.x}px, ${at.y}px) translate(${narrow ? "0" : "-50%"}, -50%)${owner ? " scale(.6)" : ""}`,
          maxWidth: narrow ? width - (n?.depth ?? 0) * INDENT - 10 : n ? n.room : Math.max(0, width - 8),
          "--dlt-i": n ? n.pos + n.depth - 1 : 0,
        } as CSSProperties}
        onFocus={() => send({ type: "focus", id })}
        onClick={() => setOpen(id, closed)}
      >
        <span className={`${p}-body`}>
          <span className={`${p}-label`}>{name}</span>
          {a && (
            <span className={`${p}-marks`} aria-hidden="true">
              {Array.from({ length: a.steps }, (_, i) => (
                <i key={i} className={`${p}-mark`} data-kind={markKind(a, i)} />
              ))}
            </span>
          )}
        </span>
        {kids > 0 && (
          <span className={`${p}-more`} data-on={closed || undefined} aria-hidden="true">+{kids}</span>
        )}
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className={[p, className].filter(Boolean).join(" ")}
      data-sized={width > 0 || undefined}
      data-ready={ready || undefined}
      style={{ height }}
    >
      <svg className={`${p}-ropes`} width={Math.max(width, 1)} height={height} aria-hidden="true">
        {nodes.map((n) => {
          const from = spot(n.parent);
          const to = spot(hiddenBy(n) ?? n.a.id);
          const d = !narrow
            ? rope(from.x, from.y + HALF, n.x, n.y - HALF)
            : elbow(from.x + 14, from.y + HALF, hiddenBy(n) ? from.x + 22 : to.x, hiddenBy(n) ? from.y + HALF + 8 : to.y);
          return (
            <path
              key={n.a.id}
              className={`${p}-rope`}
              data-gone={hiddenBy(n) ? true : undefined}
              style={{ transformOrigin: `${from.x + (narrow ? 14 : 0)}px ${from.y}px`, d: `path("${d}")`, "--dlt-i": n.pos + n.depth - 1 } as CSSProperties}
              d={d}
            />
          );
        })}
      </svg>

      <div role="tree" aria-label={label} className={`${p}-tree`} onKeyDown={onKeyDown}>
        {item(ROOT, task, nodes.length)}
        {nodes.map((n) => item(n.a.id, n.a.label, n.kids, n.a, n))}
      </div>

      <div className={`${p}-sr`} aria-live="polite">{live}</div>
    </div>
  );
}

export default DiveLineTree;
