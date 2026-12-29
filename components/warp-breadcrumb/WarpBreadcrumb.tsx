// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./WarpBreadcrumb.css";
import "../../tokens.css";

const P = "maito-warp-breadcrumb-";

/** A folder tree: [name] for a leaf, [name, children] for a folder. */
export type WarpTree = [string, WarpTree[]?];

export type WarpBreadcrumbProps = {
  tree?: WarpTree;
  /** Starting level, following the first folder at each step. */
  depth?: number;
  /** How many rings the tunnel shows. */
  rings?: number;
  /** Called with the names from the root to the current level. */
  onNavigate?: (path: string[]) => void;
  className?: string;
};

export const DEFAULT_TREE: WarpTree = ["Home", [
  ["Projects", [
    ["2026", [
      ["Design", [["Rings.fig"], ["Runway.fig"], ["Beam.fig"], ["Stars.png"]]],
      ["Research", [["Interviews", [["One.m4a"], ["Two.m4a"]]], ["Notes.md"]]],
      ["Launch", [["Plan.md"], ["Press", [["Kit.zip"]]]]],
    ]],
    ["2025", [["Archive", [["Old.zip"]]]]],
    ["Sandbox"],
  ]],
  ["Docs", [["Guides", [["Setup.md"], ["Tokens.md"], ["Motion.md"]]], ["API", [["v1.md"], ["v2.md"]]]]],
  ["Photos", [["Trips", [["Coast", [["01.jpg"], ["02.jpg"], ["03.jpg"]]], ["Hills", [["01.jpg"]]]]], ["Pets", [["Cat.jpg"]]]]],
  ["Music", [["Synth", [["Orbit.wav"]]], ["Demos"]]],
  ["Settings", [["Account"], ["Privacy"], ["Billing"], ["Keys"]]],
  ["Shared", [["Team", [["Brand", [["Logo.svg"]]]]]]],
  ["Inbox"], ["Trash"], ["Later"],
]];

type Node = { id: string; name: string; parent: Node | null; depth: number; children: Node[] };

const STEP = 0.72, R = 84, MAX_MARKS = 12;

function build(t: WarpTree, parent: Node | null, depth: number, path: string): Node {
  const n: Node = { id: path, name: t[0], parent, depth, children: [] };
  n.children = (t[1] ?? []).map((k, i) => build(k, n, depth + 1, `${path}.${i}`));
  return n;
}
const index = (root: Node) => {
  const m = new Map<string, Node>();
  const walk = (n: Node) => {
    m.set(n.id, n);
    n.children.forEach(walk);
  };
  walk(root);
  return m;
};

export function WarpBreadcrumb({ tree = DEFAULT_TREE, depth = 2, rings = 5, onNavigate, className }: WarpBreadcrumbProps) {
  const gid = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const [{ root, nodes }, setTreeState] = useState(() => {
    const r = build(tree, null, 0, "n");
    return { root: r, nodes: index(r) };
  });
  const start = (r: Node) => {
    let n = r;
    for (let i = 0; i < depth && n.children.length; i++) n = n.children[0];
    return n.id;
  };
  const [current, setCurrent] = useState(() => start(root));
  const [preview, setPreview] = useState<Record<string, number>>({});
  const [nav, setNav] = useState<{ key: number; dir: "down" | "up" | null }>({ key: 0, dir: null });
  const [press, setPress] = useState(false);
  const [live, setLive] = useState("");
  const MAX = Math.max(3, Math.min(6, Math.round(rings)));

  const cur = nodes.get(current) ?? root;
  const previewOf = (n: Node) => Math.min(preview[n.id] ?? 0, Math.min(n.children.length, MAX_MARKS) - 1);

  useEffect(() => {
    const r = build(tree, null, 0, "n");
    setTreeState({ root: r, nodes: index(r) });
    setCurrent(start(r));
    setPreview({});
  }, [tree, depth]);

  /* every ring from the root to one past the last visible level stays mounted,
     so a level change is only a new scale for each ring: CSS carries it from wherever it is */
  const line: Node[] = [];
  for (let n: Node | null = cur.parent; n; n = n.parent) line.unshift(n);
  for (let n: Node | undefined = cur, i = 0; n && i <= MAX; n = n.children[previewOf(n)], i++) line.push(n);

  const go = (next: Node, pv = preview) => {
    setPress(false);
    setPreview(pv);
    if (next === cur) return;
    setCurrent(next.id);
    setNav((v) => ({ key: v.key + 1, dir: next.depth > cur.depth ? "down" : "up" }));
    setLive(`${next.name}, level ${next.depth + 1}`);
    const path: string[] = [];
    for (let n: Node | null = next; n; n = n.parent) path.unshift(n.name);
    onNavigate?.(path);
  };
  const setPv = (i: number) => {
    if (previewOf(cur) !== i) setPreview({ ...preview, [cur.id]: i });
  };

  /* rings that appear when the previewed branch changes bloom in; nothing blooms on first paint */
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  const bloom = useCallback((el: SVGCircleElement | null) => {
    if (!el || !mounted.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ transform: "scale(0.82)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], {
      duration: 440,
      delay: Number(el.dataset.k) * 35,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      fill: "backwards",
    });
  }, []);

  /* keep keyboard focus on the previewed mark after a move */
  const keepFocus = useRef(false);
  useEffect(() => {
    if (!keepFocus.current) return;
    keepFocus.current = false;
    svgRef.current?.querySelector<SVGGElement>(`.${P}mark[tabindex="0"]`)?.focus();
  });

  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const len = Math.min(cur.children.length, MAX_MARKS);
    const pi = previewOf(cur);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      if (!len) return;
      e.preventDefault();
      keepFocus.current = true;
      setPv((pi + (e.key === "ArrowRight" ? 1 : len - 1)) % len);
    } else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      keepFocus.current = true;
      if (len) go(cur.children[pi]);
    } else if (e.key === "ArrowUp" || e.key === "Escape") {
      e.preventDefault();
      keepFocus.current = true;
      if (cur.parent) go(cur.parent);
    }
  };

  const next = cur.children[previewOf(cur)];

  return (
    <nav className={`${P}root${className ? ` ${className}` : ""}`} aria-label="Location">
      <svg
        ref={svgRef}
        className={`${P}svg`}
        viewBox="-124 -124 248 248"
        onKeyDown={onKey}
        onPointerUp={() => setPress(false)}
        onPointerLeave={() => setPress(false)}
        onPointerCancel={() => setPress(false)}
      >
        <defs>
          <radialGradient id={gid} cx="0.3" cy="0.28" r="0.85">
            <stop offset="0" className={`${P}a0`} />
            <stop offset="0.3" className={`${P}a1`} />
            <stop offset="0.65" className={`${P}a2`} />
            <stop offset="1" className={`${P}a3`} />
          </radialGradient>
        </defs>
        <g className={`${P}tunnel${press ? ` ${P}squeeze` : ""}`}>
          {line.map((n) => {
            const k = n.depth - cur.depth;
            const front = k === 0;
            const gone = k < -1 || k >= MAX;
            const shown = Math.min(n.children.length, MAX_MARKS);
            const pi = previewOf(n);
            return (
              <g
                key={n.id}
                className={`${P}ring${front ? ` ${P}front` : ""}${k === -1 ? ` ${P}behind` : ""}${gone ? ` ${P}gone` : ""}`}
                style={{ transform: `scale(${Math.pow(STEP, Math.max(-2, k)) * (k >= MAX ? 0.6 : 1)})`, transitionDelay: `${Math.max(0, k) * 35}ms` }}
              >
                <circle
                  ref={bloom}
                  data-k={Math.max(0, k)}
                  className={`${P}disc`}
                  r={R}
                  onPointerDown={() => !front && setPress(true)}
                  onClick={() => !front && go(n)}
                />
                {Array.from({ length: shown }, (_, i) => (
                  <g
                    key={i}
                    className={`${P}mark${i === pi ? ` ${P}preview` : ""}`}
                    transform={`rotate(${-90 + (i * 360) / shown}) translate(${R} 0)`}
                    style={{ "--wb-i": i } as CSSProperties}
                    role={front ? "link" : undefined}
                    aria-label={front ? n.children[i].name : undefined}
                    tabIndex={front ? (i === pi ? 0 : -1) : undefined}
                    onPointerEnter={() => front && setPv(i)}
                    onFocus={() => front && setPv(i)}
                    onPointerDown={() => front && setPress(true)}
                    onClick={() => front && go(n.children[i], { ...preview, [n.id]: i })}
                  >
                    <circle className={`${P}focus`} r={13} />
                    <circle className={`${P}hit`} r={18} />
                    <circle className={`${P}dot`} r={6} style={i === pi ? { fill: `url(#${gid})` } : undefined} />
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      </svg>
      <p className={`${P}label`}>
        <span key={nav.key} className={`${P}name${nav.dir ? ` ${P}from-${nav.dir}` : ""}`}>
          {cur.name}
        </span>
        <span className={`${P}next`}>{next ? next.name : " "}</span>
      </p>
      <button
        type="button"
        className={`${P}up`}
        disabled={!cur.parent}
        aria-label={cur.parent ? `Up to ${cur.parent.name}` : "Top level"}
        onClick={() => cur.parent && go(cur.parent)}
      >
        ↑ {cur.parent ? cur.parent.name : cur.name}
      </button>
      <p className={`${P}sr`} aria-live="polite">
        {live}
      </p>
    </nav>
  );
}
