// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactElement } from "react";
import "./OmakaseBranchTree.css";
import "../../tokens.css";

const s = {
  root: "maito-omakase-branch-tree",
  tree: "maito-omakase-branch-tree-tree",
  group: "maito-omakase-branch-tree-group",
  item: "maito-omakase-branch-tree-item",
  piece: "maito-omakase-branch-tree-piece",
  body: "maito-omakase-branch-tree-body",
  label: "maito-omakase-branch-tree-label",
  band: "maito-omakase-branch-tree-band",
  fill: "maito-omakase-branch-tree-fill",
  value: "maito-omakase-branch-tree-value",
  sr: "maito-omakase-branch-tree-sr",
};

export type PlanBranch = {
  id: string;
  /** One to three words, shown on the piece. */
  label: string;
  /** 0 to 1. Drives how far the gauge reaches. */
  certainty: number;
  children?: PlanBranch[];
};

export type OmakaseBranchTreeProps = {
  branches?: PlanBranch[];
  size?: "regular" | "compact";
  /** Ids chosen from the top level down. */
  defaultPath?: string[];
  onChoose?: (path: string[]) => void;
  className?: string;
  style?: CSSProperties;
};

export const DEFAULT_BRANCHES: PlanBranch[] = [
  {
    id: "dual",
    label: "Dual write",
    certainty: 0.72,
    children: [
      {
        id: "backfill",
        label: "Backfill first",
        certainty: 0.84,
        children: [
          { id: "flip", label: "Flip reads", certainty: 0.9 },
          { id: "canary", label: "Canary 5%", certainty: 0.62 },
        ],
      },
      { id: "shadow", label: "Shadow reads", certainty: 0.46 },
    ],
  },
  {
    id: "bluegreen",
    label: "Blue-green",
    certainty: 0.48,
    children: [
      { id: "replica", label: "Logical replica", certainty: 0.58 },
      { id: "snapshot", label: "Snapshot", certainty: 0.32 },
    ],
  },
  { id: "window", label: "Night window", certainty: 0.2 },
];

const LEAVE_MS = 200;
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";

/** path = what is chosen. While pieces leave, the tree keeps the shape of prev. */
type State = { path: string[]; prev: string[]; leaving: string[] };
type Entry = { node: PlanBranch; level: number; parent: string | null };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pct = (c: number) => Math.round(clamp(c, 0, 1) * 100);
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export const OmakaseBranchTree = forwardRef<HTMLDivElement, OmakaseBranchTreeProps>(function OmakaseBranchTree(
  { branches = DEFAULT_BRANCHES, size = "regular", defaultPath = [], onChoose, className, style },
  ref,
) {
  const [state, setState] = useState<State>({ path: defaultPath, prev: defaultPath, leaving: [] });
  const [focusId, setFocusId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const snaps = useRef(new Map<string, DOMRect>());
  const flips = useRef(new Map<string, Animation>());
  const seen = useRef<Set<string> | null>(null);
  const moveFocus = useRef(false);

  const byId = useMemo(() => {
    const map = new Map<string, Entry>();
    const walk = (list: PlanBranch[], level: number, parent: string | null) =>
      list.forEach((node) => {
        map.set(node.id, { node, level, parent });
        if (node.children) walk(node.children, level + 1, node.id);
      });
    walk(branches, 0, null);
    return map;
  }, [branches]);

  const valid = (ids: string[]) => {
    const out: string[] = [];
    for (const id of ids) {
      const e = byId.get(id);
      if (!e || e.level !== out.length || e.parent !== (out[out.length - 1] ?? null)) break;
      out.push(id);
    }
    return out;
  };
  const path = valid(state.path);
  const shown = state.leaving.length ? valid(state.prev) : path;

  const levels: PlanBranch[][] = [];
  for (let k = 0; k <= shown.length; k++) {
    const all = k === 0 ? branches : byId.get(shown[k - 1])?.node.children ?? [];
    const list = shown[k] ? all.filter((n) => n.id === shown[k]) : all;
    if (!list.length) break;
    levels.push(list);
  }

  const flat = levels.flat().map((n) => n.id).filter((id) => !state.leaving.includes(id));
  const current = focusId && flat.includes(focusId) ? focusId : flat[0];

  /** Record where every piece is on screen now, in-flight transforms included. */
  const snap = () => {
    snaps.current.clear();
    itemRefs.current.forEach((el, id) => snaps.current.set(id, el.getBoundingClientRect()));
  };

  useEffect(() => {
    if (!state.leaving.length) return;
    const t = setTimeout(() => {
      snap();
      setState((prev) => ({ ...prev, leaving: [] }));
    }, calm() ? 0 : LEAVE_MS);
    return () => clearTimeout(t);
  }, [state.leaving]);

  // Pieces that changed place glide there from where they were; new pieces drop in, staggered.
  useIsoLayoutEffect(() => {
    const first = seen.current === null;
    const known = seen.current ?? new Set<string>();
    const still = first || calm();
    const moved = new Map<string, { x: number; y: number }>();
    if (!still) {
      itemRefs.current.forEach((_, id) => flips.current.get(id)?.cancel());
      itemRefs.current.forEach((el, id) => {
        const from = snaps.current.get(id);
        if (!from) return;
        const to = el.getBoundingClientRect();
        moved.set(id, { x: from.left - to.left, y: from.top - to.top });
      });
    }
    let fresh = 0;
    itemRefs.current.forEach((el, id) => {
      if (!known.has(id)) {
        known.add(id);
        if (!still) {
          el.animate(
            [
              { opacity: 0, transform: "translateY(-10px) scale(.94)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 460, delay: fresh++ * 40, easing: SPRING, fill: "backwards" },
          );
        }
        return;
      }
      const raw = moved.get(id);
      if (!raw) return;
      const up = moved.get(byId.get(id)?.parent ?? "");
      const x = raw.x - (up?.x ?? 0);
      const y = raw.y - (up?.y ?? 0);
      if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) return;
      flips.current.set(
        id,
        el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration: 480, easing: SPRING }),
      );
    });
    known.forEach((id) => {
      if (!itemRefs.current.has(id)) {
        known.delete(id);
        flips.current.delete(id);
      }
    });
    seen.current = known;
    snaps.current.clear();
  });

  useEffect(() => {
    if (!moveFocus.current || !current) return;
    moveFocus.current = false;
    itemRefs.current.get(current)?.focus();
  }, [current]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setAnnounce("Plan updated.");
  }, [branches]);

  const choose = (id: string) => {
    const e = byId.get(id);
    if (!e || state.leaving.includes(id)) return;
    const level = e.level;
    snap();
    if (path[level] === id) {
      const leaving = levels.slice(level + 1).flat().map((n) => n.id).filter((n) => !state.leaving.includes(n));
      setState({ path: path.slice(0, level), prev: shown, leaving });
      setAnnounce(`${e.node.label} unchosen.`);
      onChoose?.(path.slice(0, level));
      return;
    }
    const leaving = (levels[level] ?? []).filter((n) => n.id !== id).map((n) => n.id);
    const next = [...shown.slice(0, level), id];
    setState({ path: next, prev: shown.slice(0, level), leaving });
    setAnnounce(`${e.node.label} chosen, ${pct(e.node.certainty)} percent.`);
    onChoose?.(next);
    // Anticipation: the piece dips while its siblings leave, then springs out as it takes its place.
    if (!calm()) {
      itemRefs.current.get(id)?.querySelector(`.${s.body}`)?.animate(
        [
          { transform: "scale(1)", easing: FEEDBACK },
          { transform: "scale(.95, .9)", offset: 0.34, easing: SPRING },
          { transform: "scale(1)" },
        ],
        { duration: 560 },
      );
    }
  };

  const onKey = (ev: KeyboardEvent<HTMLUListElement>) => {
    if (!current) return;
    const i = flat.indexOf(current);
    const e = byId.get(current);
    if (!e) return;
    let next: string | undefined;
    switch (ev.key) {
      case "ArrowDown": next = flat[i + 1]; break;
      case "ArrowUp": next = flat[i - 1]; break;
      case "Home": next = flat[0]; break;
      case "End": next = flat[flat.length - 1]; break;
      case "ArrowRight": next = path[e.level] === current ? flat[i + 1] : undefined; break;
      case "ArrowLeft": next = e.parent ?? undefined; break;
      case "Enter":
      case " ": ev.preventDefault(); choose(current); return;
      default: return;
    }
    ev.preventDefault();
    if (next) {
      moveFocus.current = true;
      setFocusId(next);
    }
  };

  const renderLevel = (k: number): ReactElement | null => {
    const list = levels[k];
    if (!list?.length) return null;
    const live = list.filter((n) => !state.leaving.includes(n.id));
    return (
      <ul role={k === 0 ? "tree" : "group"} aria-label={k === 0 ? "Plan branches" : undefined} className={k === 0 ? s.tree : s.group} onKeyDown={k === 0 ? onKey : undefined}>
        {list.map((n) => {
          const chosen = path[k] === n.id;
          const leaving = state.leaving.includes(n.id);
          const c = clamp(n.certainty, 0, 1);
          return (
            <li
              key={n.id}
              ref={(el) => {
                if (el) itemRefs.current.set(n.id, el);
                else itemRefs.current.delete(n.id);
              }}
              role="treeitem"
              className={s.item}
              data-leaving={leaving || undefined}
              aria-level={k + 1}
              aria-posinset={leaving ? undefined : live.indexOf(n) + 1}
              aria-setsize={leaving ? undefined : live.length}
              aria-selected={chosen}
              aria-expanded={n.children?.length ? chosen : undefined}
              aria-label={`${n.label}, ${pct(c)} percent`}
              tabIndex={!leaving && n.id === current ? 0 : -1}
              onFocus={(ev) => ev.target === ev.currentTarget && setFocusId(n.id)}
              style={{ "--obt-c": c } as CSSProperties}
            >
              <div className={s.piece} onClick={() => choose(n.id)} aria-hidden="true">
                <div className={s.body}>
                  <span className={s.label}>{n.label}</span>
                  <span className={s.band}>
                    <span className={s.fill} />
                  </span>
                  <span className={s.value}>{pct(c)}%</span>
                </div>
              </div>
              {shown[k] === n.id && renderLevel(k + 1)}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div ref={ref} className={[s.root, className].filter(Boolean).join(" ")} data-size={size} style={style}>
      {renderLevel(0)}
      <div className={s.sr} aria-live="polite">{announce}</div>
    </div>
  );
});

export default OmakaseBranchTree;
