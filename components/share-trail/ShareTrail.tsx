// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useState, type CSSProperties } from "react";
import "./ShareTrail.css";
import "../../tokens.css";

const P = "maito-share-trail-";
const c = (names: string) => names.split(" ").filter(Boolean).map((n) => P + n).join(" ");

export type ShareTrailMode = "path" | "tree";

export type ShareTrailProps = {
  /** Path folds everyone after you into one count; tree fans them out. */
  mode?: ShareTrailMode;
  /** How many extra shares have happened after you, 0 to 16. */
  shares?: number;
  /** The four people you shared with; `more` is how many they shared with in turn. */
  people?: ShareTrailPeople;
  className?: string;
};

const SLOTS = 4, MAX_SHARES = 16;
const YOU_X = 28, MID_Y = 88, CHILD_X = 150, SPOKE = CHILD_X - YOU_X, GAP = 44;
export type ShareTrailPerson = { name: string; initials: string; more: number };
export type ShareTrailPeople = [ShareTrailPerson, ShareTrailPerson, ShareTrailPerson, ShareTrailPerson];

export const DEFAULT_PEOPLE: ShareTrailPeople = [
  { name: "Sofía Vega", initials: "SV", more: 38 },
  { name: "Diego Ríos", initials: "DR", more: 11 },
  { name: "Paula Núñez", initials: "PN", more: 0 },
  { name: "Camila Soto", initials: "CS", more: 0 },
];
const DIGITS = "0123456789".split("");
const r2 = (n: number) => Math.round(n * 100) / 100;

function Roll({ value }: { value: number }) {
  const str = String(value);
  return (
    <span className={c("num")}>
      {str.split("").map((d, i) => (
        <span key={str.length - i} className={c("dig")}>
          <span className={c("strip")} style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
            {DIGITS.map((n) => <span key={n} className={c("d")}>{n}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

const PeopleIcon = () => (
  <svg className={c("icon")} viewBox="0 0 12 12" aria-hidden="true">
    <circle cx="6" cy="4" r="2.2" />
    <path d="M1.8 10.6c.4-2.2 2.1-3.3 4.2-3.3s3.8 1.1 4.2 3.3z" />
  </svg>
);

export function ShareTrail({ mode = "path", shares = 0, people: PEOPLE = DEFAULT_PEOPLE, className }: ShareTrailProps) {
  const [open, setOpen] = useState(mode === "tree");
  useEffect(() => { setOpen(mode === "tree"); }, [mode]);

  const extra = Math.min(MAX_SHARES, Math.max(0, Math.round(shares)));
  const count = extra > 0 ? SLOTS : SLOTS - 1;
  const spread = Math.max(0, extra - 1);
  const people = PEOPLE.map((p, i) => {
    const present = i < count;
    const more = p.more + Math.floor(spread / SLOTS) + (i < spread % SLOTS ? 1 : 0);
    const y = MID_Y + (i - (count - 1) / 2) * GAP;
    const dy = y - MID_Y;
    return {
      ...p, present, more, y,
      angle: r2((Math.atan2(dy, SPOKE) * 180) / Math.PI),
      stretch: r2(Math.hypot(SPOKE, dy) / SPOKE),
    };
  });
  const total = people.reduce((sum, p) => sum + (p.present ? 1 + p.more : 0), 0);

  return (
    <div className={[c(open ? "root open" : "root"), className].filter(Boolean).join(" ")}>
      {people.map((p, i) => (
        <span
          key={p.initials}
          className={c(p.present ? "spoke on" : "spoke")}
          style={{ "--i": i, "--a": `${p.angle}deg`, "--s": p.stretch } as CSSProperties}
        />
      ))}
      <ul className={c("list")} aria-hidden={!open}>
        {people.map((p, i) => (
          <li
            key={p.initials}
            className={c(p.present ? "person on" : "person")}
            style={{ "--i": i, "--y": `${p.y}px` } as CSSProperties}
          >
            <span className={c(p.more > 0 ? "tail on" : "tail")} />
            <span className={c("face")} aria-hidden="true">{p.initials}</span>
            <span className={c(p.more > 0 ? "chip more on" : "chip more")} aria-hidden="true">
              <PeopleIcon /><Roll value={p.more} />
            </span>
            <span className={c("sr")}>{p.name}{p.more > 0 ? `, ${p.more} more` : ""}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={c("you")}
        aria-expanded={open}
        aria-label={`You, ${total} people reached`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
      >
        <span className={c("stem")} />
        <span className={c("halo")} />
        <span className={c("av")}>You</span>
        <span className={c("chip sum")}><PeopleIcon /><Roll value={total} /></span>
      </button>
      <p className={c("sr")} aria-live="polite">{open ? "Expanded" : "Collapsed"}. {total} people reached.</p>
    </div>
  );
}

export default ShareTrail;
