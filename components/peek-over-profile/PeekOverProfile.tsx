// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./PeekOverProfile.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s: Record<string, string> = {
  root: "maito-peek-over-profile-root",
  row: "maito-peek-over-profile-row",
  person: "maito-peek-over-profile-person",
  active: "maito-peek-over-profile-active",
  leaving: "maito-peek-over-profile-leaving",
  face: "maito-peek-over-profile-face",
  pos: "maito-peek-over-profile-pos",
  jump: "maito-peek-over-profile-jump",
  card: "maito-peek-over-profile-card",
  open: "maito-peek-over-profile-open",
  layer: "maito-peek-over-profile-layer",
  name: "maito-peek-over-profile-name",
  role: "maito-peek-over-profile-role",
  sr: "maito-peek-over-profile-sr",
};

export type PeekGroup = "likes" | "team";

export interface PeekPerson {
  name: string;
  role: string;
}

export interface PeekGroupData {
  /** Accessible name of the row. */
  label: string;
  people: PeekPerson[];
}

export interface PeekOverProfileProps {
  /** Which group the row shows. */
  group?: PeekGroup;
  /** Faces shown (3 to 5). */
  visible?: number;
  /** Milliseconds the pointer rests on a face before the card opens. */
  delay?: number;
  /** Replace the built-in groups. */
  groups?: Record<string, PeekGroupData>;
  className?: string;
}

export const DEFAULT_GROUPS: Record<string, PeekGroupData> = {
  likes: {
    label: "Liked by",
    people: [
      { name: "Ana Ruiz", role: "Design · Lisbon" },
      { name: "Leo Vidal", role: "Photography · Oslo" },
      { name: "Mara Soto", role: "Illustration · Lima" },
      { name: "Ivan Rios", role: "Code · Madrid" },
      { name: "Sol Pena", role: "Music · Quito" },
    ],
  },
  team: {
    label: "Team",
    people: [
      { name: "Nico Paz", role: "Product · Santiago" },
      { name: "Eva Lara", role: "Backend · Austin" },
      { name: "Tom Gill", role: "Data · Valencia" },
      { name: "Rita Mora", role: "Support · Montevideo" },
      { name: "Abril Sanz", role: "Marketing · Rosario" },
    ],
  },
};

const MIN = 3, MAX = 5, LEAVE_MS = 200, CLOSE_MS = 220, CARD_W = 208, EDGE = 16;
const SLOP = 6;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const initials = (name: string) => name.split(/\s+/).map(w => w.charAt(0)).join("").slice(0, 2).toUpperCase();

export function PeekOverProfile({
  group = "likes",
  visible = 4,
  delay = 250,
  groups = DEFAULT_GROUPS,
  className,
}: PeekOverProfileProps) {
  const data = groups[group] ?? groups[Object.keys(groups)[0]];
  const maxFaces = Math.min(MAX, data.people.length);
  const want = clamp(Math.round(visible), Math.min(MIN, maxFaces), maxFaces);

  const [active, setActive] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  /* faces that stay mounted while they animate out */
  const [rendered, setRendered] = useState(want);
  const shown = Math.max(rendered, want);

  const rootRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const faceRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tIntent = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const tLeave = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /* finger on the row: where it landed and what was open then */
  const touch = useRef({ x: 0, down: false, scrubbed: false, was: null as number | null });
  const [width, setWidth] = useState(CARD_W);
  const [announce, setAnnounce] = useState("");

  /* reset when group or count changes */
  const [prevKey, setPrevKey] = useState(`${group}|${want}`);
  if (prevKey !== `${group}|${want}`) {
    const groupChanged = prevKey.split("|")[0] !== group;
    setPrevKey(`${group}|${want}`);
    setActive(null);
    setFocus(f => (groupChanged ? 0 : Math.min(f, want - 1)));
    if (groupChanged) setRendered(want);
  }
  useEffect(() => {
    if (rendered === want) return;
    const t = setTimeout(() => setRendered(want), LEAVE_MS);
    return () => clearTimeout(t);
  }, [rendered, want]);

  const person = active !== null ? data.people[active] : undefined;

  /* card text: two layers; the new person rolls in on the idle layer */
  const [layers, setLayers] = useState<[PeekPerson | null, PeekPerson | null]>([null, null]);
  const front = useRef(0);
  const prevActive = useRef<number | null>(null);
  const prevGroup = useRef(group);

  const align = useCallback((i: number) => {
    const root = rootRef.current, btn = faceRefs.current[i], pos = posRef.current;
    if (!root || !btn || !pos) return;
    const rr = root.getBoundingClientRect();
    const w = Math.min(CARD_W, rr.width - EDGE * 2);
    setWidth(w);
    /* offsetLeft ignores the lift transform, so the card never chases the face */
    const x = btn.offsetLeft + (btn.offsetParent as HTMLElement).offsetLeft + btn.offsetWidth / 2 - w / 2;
    pos.style.transform = `translateX(${Math.round(clamp(x, EDGE, Math.max(EDGE, rr.width - EDGE - w)))}px)`;
  }, []);

  useLayoutEffect(() => {
    const pos = posRef.current, card = cardRef.current;
    if (!pos || !card) return;
    const was = prevActive.current, sameGroup = prevGroup.current === group;
    prevActive.current = active;
    prevGroup.current = group;
    if (active === null || !person) return;
    const opening = was === null || !sameGroup;
    if (opening) pos.classList.add(s.jump);
    align(active);
    if (opening) { void pos.offsetWidth; pos.classList.remove(s.jump); }
    const dir = opening ? 0 : Math.sign(active - (was as number));
    const idle = 1 - front.current;
    front.current = idle;
    setLayers(l => (idle === 0 ? [person, l[1]] : [l[0], person]));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [a, b] = [card.children[1 - idle] as HTMLElement, card.children[idle] as HTMLElement];
    [a, b].forEach(c => c.getAnimations().forEach(x => x.cancel()));
    a.style.opacity = "0";
    b.style.opacity = "1";
    if (dir === 0 || reduce) return;
    const o: KeyframeAnimationOptions = { duration: 200, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" };
    a.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${-dir * 60}%)`, opacity: 0 }], o);
    b.animate([{ transform: `translateY(${dir * 60}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], o);
  }, [active, group, person, align]);

  useEffect(() => {
    if (person) setAnnounce(`${person.name}. ${person.role}.`);
  }, [person]);

  useEffect(() => {
    if (active === null) return;
    const on = () => align(active);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, [active, align]);

  useEffect(() => {
    const down = (e: globalThis.PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", down);
    return () => { document.removeEventListener("pointerdown", down); clearTimeout(tIntent.current); clearTimeout(tLeave.current); };
  }, []);

  const open = (i: number) => { setActive(i); setFocus(i); };
  const close = () => setActive(null);
  const nearest = (x: number) => {
    let best = 0, dist = Infinity;
    faceRefs.current.slice(0, want).forEach((b, i) => {
      if (!b) return;
      const r = b.getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2));
      if (d < dist) { dist = d; best = i; }
    });
    return best;
  };
  const down = (e: PointerEvent) => {
    const finger = e.pointerType === "touch";
    touch.current = { x: e.clientX, down: finger, scrubbed: false, was: finger ? active : null };
  };
  /* sliding sideways scrubs through people; vertical stays with the page */
  const move = (e: PointerEvent) => {
    const t = touch.current;
    if (!t.down || (!t.scrubbed && Math.abs(e.clientX - t.x) < SLOP)) return;
    t.scrubbed = true;
    const i = nearest(e.clientX);
    if (i !== active) open(i);
  };
  const up = () => { touch.current.down = false; };
  /* a tap opens, a second tap on the same face closes */
  const press = (i: number) => {
    const t = touch.current;
    if (t.scrubbed) { t.scrubbed = false; return; }
    if (t.was === i) close(); else open(i);
    t.was = null;
  };
  const intent = (i: number) => {
    clearTimeout(tIntent.current); clearTimeout(tLeave.current);
    if (active !== null || delay <= 0) open(i);
    else tIntent.current = setTimeout(() => open(i), delay);
  };
  const leave = (e: { pointerType: string }) => {
    if (e.pointerType === "touch") return;
    clearTimeout(tIntent.current);
    tLeave.current = setTimeout(close, CLOSE_MS);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") { close(); return; }
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const i = ((focus + d) % want + want) % want;
    open(i);
    faceRefs.current[i]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={[s.root, className].filter(Boolean).join(" ")}
      onKeyDown={onKey}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(); }}
    >
      <div
        className={s.row}
        role="group"
        aria-label={data.label}
        onPointerEnter={() => clearTimeout(tLeave.current)}
        onPointerLeave={leave}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {data.people.slice(0, shown).map((p, i) => (
          <button
            key={group + p.name}
            ref={el => { faceRefs.current[i] = el; }}
            type="button"
            className={[s.person, i === active && s.active, i >= want && s.leaving].filter(Boolean).join(" ")}
            style={{ "--pop-d": `${i * 40}ms` } as CSSProperties}
            aria-label={p.name}
            disabled={i >= want}
            tabIndex={i === focus ? 0 : -1}
            onPointerEnter={e => { if (e.pointerType !== "touch") intent(i); }}
            onPointerLeave={() => clearTimeout(tIntent.current)}
            onClick={() => press(i)}
            onFocus={() => { if (active !== i) open(i); }}
          >
            <span className={s.face} aria-hidden="true">{initials(p.name)}</span>
          </button>
        ))}
      </div>

      <div ref={posRef} className={[s.pos, s.jump].join(" ")} aria-hidden="true">
        <div
          ref={cardRef}
          className={[s.card, person && s.open].filter(Boolean).join(" ")}
          style={{ width }}
        >
          {[0, 1].map(n => (
            <div key={n} className={s.layer}>
              <span className={s.name}>{layers[n]?.name}</span>
              <span className={s.role}>{layers[n]?.role}</span>
            </div>
          ))}
        </div>
      </div>
      <p className={s.sr} aria-live="polite">{announce}</p>
    </div>
  );
}
