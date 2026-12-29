// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./AnnotatedSetupRing.css";
import "../../tokens.css";

const s = {
  root: "maito-annotated-setup-ring",
  svg: "maito-annotated-setup-ring-svg",
  stop: "maito-annotated-setup-ring-stop",
  seg: "maito-annotated-setup-ring-seg",
  hit: "maito-annotated-setup-ring-hit",
  halo: "maito-annotated-setup-ring-halo",
  base: "maito-annotated-setup-ring-base",
  ink: "maito-annotated-setup-ring-ink",
  count: "maito-annotated-setup-ring-count",
  window: "maito-annotated-setup-ring-window",
  roll: "maito-annotated-setup-ring-roll",
  total: "maito-annotated-setup-ring-total",
  name: "maito-annotated-setup-ring-name",
  sr: "maito-annotated-setup-ring-sr",
};

export type SetupStep = {
  id: string;
  label: string;
  done?: boolean;
};

export type AnnotatedSetupRingProps = {
  steps?: SetupStep[];
  /** Accessible name of the ring. */
  label?: string;
  /** Called with the step id when a segment is toggled. */
  onStepSelect?: (id: string) => void;
  className?: string;
  style?: CSSProperties;
};

export const DEFAULT_STEPS: SetupStep[] = [
  { id: "profile", label: "Add your photo", done: true },
  { id: "workspace", label: "Name the workspace", done: true },
  { id: "import", label: "Import contacts", done: true },
  { id: "calendar", label: "Connect calendar" },
  { id: "team", label: "Invite your team" },
];

const C = 90;
const R = 70;
const GAP = 15;

const f = (n: number) => n.toFixed(2);
const at = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${f(C + R * Math.cos(a))} ${f(C + R * Math.sin(a))}`;
};
const arc = (a0: number, a1: number) => `M${at(a0)} A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${at(a1)}`;
const doneIds = (steps: SetupStep[]) => steps.filter((x) => x.done).map((x) => x.id);

export function AnnotatedSetupRing({
  steps = DEFAULT_STEPS,
  label = "Setup progress",
  onStepSelect,
  className,
  style,
}: AnnotatedSetupRingProps) {
  const gradient = useId();
  const [on, setOn] = useState<string[]>(() => doneIds(steps));
  const [pressed, setPressed] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [last, setLast] = useState<string | null>(null);
  const sig = steps.map((x) => `${x.id}:${x.done ? 1 : 0}`).join("|");
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setOn(doneIds(steps));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  const n = Math.max(1, steps.length);
  const done = steps.filter((x) => on.includes(x.id)).length;
  const span = Math.max(1, 360 / n - GAP);

  const toggle = (step: SetupStep) => {
    const next = on.includes(step.id) ? on.filter((id) => id !== step.id) : [...on, step.id];
    const count = steps.filter((x) => next.includes(x.id)).length;
    setOn(next);
    setLast(step.id);
    setAnnounce(count === n ? "All steps done." : `${count} of ${n} steps done.`);
    onStepSelect?.(step.id);
  };

  const keyDown = (e: KeyboardEvent, id: string) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    setPressed(id);
  };
  const keyUp = (e: KeyboardEvent, step: SetupStep) => {
    if (e.key !== " " && e.key !== "Enter") return;
    if (pressed === step.id) toggle(step);
    setPressed(null);
  };

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} style={style} role="group" aria-label={label}>
      <svg className={s.svg} viewBox={`0 0 ${2 * C} ${2 * C}`}>
        <defs>
          <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1={C - R - 30} y1={C - R - 30} x2={C + R} y2={C + R}>
            <stop className={s.stop} data-stop="0" offset="0" />
            <stop className={s.stop} data-stop="1" offset="0.3" />
            <stop className={s.stop} data-stop="2" offset="0.66" />
            <stop className={s.stop} data-stop="3" offset="1" />
          </linearGradient>
        </defs>
        {steps.map((step, i) => {
          const a0 = -90 + GAP / 2 + i * (360 / n);
          const d = arc(a0, a0 + span);
          const checked = on.includes(step.id);
          return (
            <g
              key={step.id}
              className={s.seg}
              role="checkbox"
              tabIndex={0}
              aria-checked={checked}
              aria-label={step.label}
              data-on={checked || undefined}
              data-press={pressed === step.id || undefined}
              onPointerDown={() => setPressed(step.id)}
              onPointerUp={() => setPressed(null)}
              onPointerLeave={() => setPressed(null)}
              onPointerCancel={() => setPressed(null)}
              onClick={() => toggle(step)}
              onKeyDown={(e) => keyDown(e, step.id)}
              onKeyUp={(e) => keyUp(e, step)}
              onBlur={() => setPressed(null)}
            >
              <path className={s.hit} d={d} />
              <path className={s.halo} d={d} />
              <path className={s.base} d={d} />
              <path className={s.ink} d={d} stroke={`url(#${gradient})`} />
            </g>
          );
        })}
      </svg>
      <div className={s.count} aria-hidden="true">
        <span className={s.window}>
          <span className={s.roll} style={{ transform: `translateY(${-done}em)` }}>
            {Array.from({ length: n + 1 }, (_, i) => (
              <span key={i}>{i}</span>
            ))}
          </span>
        </span>
        <span className={s.total}>/{n}</span>
      </div>
      <div className={s.name} aria-hidden="true">
        {steps.find((x) => x.id === last)?.label}
      </div>
      <p className={s.sr} aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

export default AnnotatedSetupRing;
