// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import "./PresenceBowl.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  pb: "maito-presence-bowl-pb",
  sr: "maito-presence-bowl-sr",
  bowl: "maito-presence-bowl-bowl",
  item: "maito-presence-bowl-item",
  fish: "maito-presence-bowl-fish",
  face: "maito-presence-bowl-face",
  dot: "maito-presence-bowl-dot",
  idle: "maito-presence-bowl-idle",
  gone: "maito-presence-bowl-gone",
  active: "maito-presence-bowl-active",
  held: "maito-presence-bowl-held",
  tip: "maito-presence-bowl-tip",
  tag: "maito-presence-bowl-tag",
  on: "maito-presence-bowl-on",
};

export type PresenceState = "viewing" | "active" | "idle";

export type Person = {
  id: number | string;
  name: string;
  /** Up to two letters; derived from the name when omitted. */
  initials?: string;
  state: PresenceState;
};

export type BowlShape = "bowl" | "circle" | "pill";
export type BowlSize = { w: number; h: number; r: number };

export type PresenceBowlProps = {
  people?: Person[];
  /** Outline of the bowl. */
  shape?: BowlShape;
  /** Explicit size; overrides `shape`. */
  size?: BowlSize;
  /** How many people show as full avatars; the rest swim as dots. */
  maxFull?: number;
  fishR?: number;
  dotR?: number;
  ariaLabel?: string;
  className?: string;
};

export const SHAPES: Record<BowlShape, BowlSize> = {
  bowl: { w: 260, h: 200, r: 36 },
  circle: { w: 220, h: 220, r: 110 },
  pill: { w: 300, h: 120, r: 60 },
};

/* ── demo roster ── */
export const PEOPLE_POOL = [
  "Laura Mendes", "Diego Rams", "Anna Lowe", "Tom Becker", "Ines Rudd", "Leo Park", "Sophie Vale", "Ivan Cross",
  "Nora Dean", "Paul Reyes", "Mara Quinn", "Lars Olsen", "Ellen Scott", "Hugo Lane", "Carla Gill", "Ray Ibbot",
  "Julia Page", "Omar Haddad", "Vera Costa", "Bruno Silva",
];
let seq = 0;
export const makePerson = (name: string): Person => ({ id: ++seq, name, state: "viewing" });
export const demoPeople = (): Person[] => {
  seq = 0;
  const people = PEOPLE_POOL.slice(0, 14).map(makePerson);
  people[0] = { ...people[0], state: "active" };
  people[3] = { ...people[3], state: "idle" };
  people[6] = { ...people[6], state: "active" };
  return people;
};
const DEFAULT_PEOPLE = demoPeople();

const initialsOf = (p: Person) => p.initials ?? p.name.split(" ").map(w => w[0]).join("").slice(0, 2);
/* seeded PRNG (mulberry32): render stays deterministic, so server and client markup match */
const prng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash = (str: string) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h; };

type Fish = {
  p: Person; x: number; y: number; vx: number; vy: number; r: number;
  /* scale is its own spring: s position, sv velocity, ts target */
  s: number; sv: number; ts: number;
  tx: number; ty: number; next: number; hold: boolean; press: boolean; dot: boolean; leaving: boolean; placed: boolean;
  btn: HTMLButtonElement | null;
};

/* keep a fish inside the rounded outline; kill the velocity that points out */
const contain = (f: Fish, { w, h, r: cr }: BowlSize) => {
  const lim = Math.max(1, cr - f.r - 4);
  const qx = Math.min(Math.max(f.x, cr), w - cr), qy = Math.min(Math.max(f.y, cr), h - cr);
  const dx = f.x - qx, dy = f.y - qy, d = Math.sqrt(dx * dx + dy * dy);
  if (d > lim) {
    f.x = qx + dx / d * lim; f.y = qy + dy / d * lim;
    const nx = dx / d, ny = dy / d, vn = f.vx * nx + f.vy * ny;
    if (vn > 0) { f.vx -= vn * nx; f.vy -= vn * ny; }
  }
};

/* one physics step: pull to the target, push neighbours apart, damp. Returns true while something still moves. */
const step = (list: Fish[], dims: BowlSize, dt: number, damp: number, dampOut: number) => {
  let busy = false;
  for (const f of list) {
    if (f.hold) { f.vx *= .5; f.vy *= .5; continue; }
    const k = f.leaving ? 3 : .5;
    f.vx += (f.tx - f.x) * k * dt; f.vy += (f.ty - f.y) * k * dt;
    for (const g of list) {
      if (g === f || g.leaving) continue;
      /* a held avatar grows, so its neighbours give it more room */
      const dx = f.x - g.x, dy = f.y - g.y, d = Math.sqrt(dx * dx + dy * dy) || .01, min = f.r + g.r + (g.hold ? 12 : 4);
      if (d < min) { const push = (min - d) * 60 * dt; f.vx += dx / d * push; f.vy += dy / d * push; }
    }
    const c = f.leaving ? dampOut : damp;
    f.vx *= c; f.vy *= c;
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (!f.leaving && f.y > 0) contain(f, dims);
    if (f.leaving || f.vx * f.vx + f.vy * f.vy > 9) busy = true;
  }
  return busy;
};

export function PresenceBowl({
  people = DEFAULT_PEOPLE,
  shape = "bowl",
  size,
  maxFull = 8,
  fishR = 17,
  dotR = 5,
  ariaLabel = "People online",
  className,
}: PresenceBowlProps) {
  const dims = size ?? SHAPES[shape];

  const bowlRef = useRef<HTMLUListElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const finger = useRef<{ x: number; y: number; slide: boolean } | null>(null);
  const picked = useRef<Person["id"] | null>(null);
  const fish = useRef(new Map<Person["id"], Fish>()).current;
  const dimsRef = useRef(dims);
  const reduced = useRef(false);
  const pausedRef = useRef(false);
  const mounted = useRef(false);
  const prev = useRef<Map<Person["id"], Person> | null>(null);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>()).current;
  /* the physics loop sleeps when settled or off-screen; kick wakes it, stir lets each fish pick a new spot */
  const kick = useRef<(stir?: boolean) => void>(() => {});

  const [leaving, setLeaving] = useState<Person[]>([]);
  const [heldId, setHeldId] = useState<Person["id"] | null>(null);
  const [tipName, setTipName] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const rand = useRef<() => number>(null);
  rand.current ??= prng(hash(people.map(p => p.id).join("|")));
  const rnd = (a: number, b: number) => a + rand.current!() * (b - a);

  /* `now` is null during render: the wait starts on the first animation frame */
  const retarget = (f: Fish, now: number | null = performance.now()) => {
    const { w, h } = dimsRef.current, r = f.r + 6;
    const top = r, bot = h - r;
    let y0 = top, y1 = bot;
    if (f.dot) y0 = h * .62;
    else if (f.p.state === "active") y1 = Math.max(top, h * .4);
    else if (f.p.state === "idle") y0 = h * .6;
    f.tx = rnd(r, w - r); f.ty = rnd(y0, Math.max(y0, y1));
    f.placed = false;
    const wait = rnd(4000, 8000);
    f.next = now == null ? -wait : now + wait;
  };

  /* full avatars: active first, then by arrival; the rest become a school of dots */
  const dots = useMemo(() => {
    const order = people.map((p, i) => ({ p, i }))
      .sort((a, b) => ((+(b.p.state === "active")) - (+(a.p.state === "active"))) || (a.i - b.i));
    return new Set(order.slice(maxFull).map(o => o.p.id));
  }, [people, maxFull]);

  /* records exist before first paint, already at rest; a late arrival drops in from the top edge */
  let created = false;
  for (const p of people) {
    if (fish.has(p.id)) continue;
    const drop = mounted.current && !reduced.current, { w } = dimsRef.current, dot = dots.has(p.id), base = dot ? dotR / fishR : 1;
    const f: Fish = {
      p, x: 0, y: 0, vx: 0, vy: drop ? 90 : 0, r: dot ? dotR : fishR, s: base, sv: 0, ts: base,
      tx: 0, ty: 0, next: 0, hold: false, press: false, dot, leaving: false, placed: false, btn: null,
    };
    retarget(f, null);
    if (drop) { f.x = rnd(40, w - 40); f.y = -24; } else { f.x = f.tx; f.y = f.ty; f.placed = true; }
    fish.set(p.id, f);
    created = true;
  }
  if (created && !mounted.current) {
    /* settle the first layout here, with exact arithmetic only, so nothing moves on load */
    const list = [...fish.values()];
    for (let i = 0; i < 400; i++) step(list, dimsRef.current, 1 / 30, .9, .9);
    for (const f of list) { f.vx = 0; f.vy = 0; }
  }

  useLayoutEffect(() => {
    reduced.current = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  /* diff roster: joins drop in, leavers float out, state changes retarget */
  useLayoutEffect(() => {
    const now = new Map(people.map(p => [p.id, p]));
    const before = prev.current;
    if (before) {
      for (const p of people) {
        const old = before.get(p.id), f = fish.get(p.id)!;
        f.p = p;
        if (!old) setAnnouncement(`${p.name} joined`);
        else if (old.state !== p.state) retarget(f);
      }
      for (const [id, p] of before) {
        if (now.has(id)) continue;
        const f = fish.get(id);
        if (!f) continue;
        f.leaving = true; f.hold = false; f.ty = -40;
        setLeaving(l => [...l, p]);
        setAnnouncement(`${p.name} left`);
        const t = setTimeout(() => {
          timers.delete(t);
          fish.delete(id);
          setLeaving(l => l.filter(q => q.id !== id));
        }, reduced.current ? 0 : 900);
        timers.add(t);
      }
    }
    prev.current = now;
    for (const p of people) {
      const f = fish.get(p.id)!, dot = dots.has(p.id);
      f.r = dot ? dotR : fishR;
      if (dot !== f.dot) { f.dot = dot; retarget(f); }
    }
    kick.current();
  }, [people, dots, fishR, dotR]);

  useEffect(() => { mounted.current = true; }, []);
  useEffect(() => () => { timers.forEach(clearTimeout); timers.clear(); }, []);

  /* shape change: everyone swims to a new spot inside the new outline */
  useLayoutEffect(() => {
    const d = dimsRef.current;
    dimsRef.current = dims;
    if (d.w !== dims.w || d.h !== dims.h || d.r !== dims.r) { fish.forEach(f => { if (!f.leaving) retarget(f); }); kick.current(); }
  }, [dims.w, dims.h, dims.r]);

  const placeTip = (f: Fish) => {
    const bowl = bowlRef.current, tip = tipRef.current;
    if (!bowl || !tip) return;
    const x = bowl.offsetLeft + bowl.clientLeft + f.x;
    /* under a finger the name sits above the bowl, where the hand does not hide it */
    const y = touched.current ? bowl.offsetTop - 6 : bowl.offsetTop + bowl.clientTop + f.y - fishR * f.s - 8;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  };

  /* physics loop: runs while something moves and the bowl is on screen */
  useEffect(() => {
    /* quiet counts frames in a row where nothing moved; half a second of quiet ends the loop */
    let last = 0, raf = 0, visible = true, stirUntil = 0, quiet = 0;
    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      const list = [...fish.values()], still = reduced.current;
      let busy = false;
      if (still) {
        for (const f of list) { if (!f.placed) { f.x = f.tx; f.y = f.ty; f.placed = true; } contain(f, dimsRef.current); }
      } else if (!pausedRef.current) {
        for (const f of list) {
          if (f.next < 0) f.next = now - f.next;
          if (!f.leaving && !f.hold && now > f.next && now < stirUntil) retarget(f, now);
        }
        busy = step(list, dimsRef.current, dt, Math.pow(.3, dt), Math.pow(.5, dt));
        if (now < stirUntil) busy = true;
      }
      for (const f of list) {
        f.ts = (f.dot ? f.r / fishR : 1) * (f.hold ? (f.press ? 1.1 : 1.18) : 1);
        if (still) { f.s = f.ts; f.sv = 0; }
        else {
          f.sv += ((f.ts - f.s) * 260 - f.sv * 16) * dt;
          f.s += f.sv * dt;
          if (Math.abs(f.ts - f.s) > .002 || Math.abs(f.sv) > .02) busy = true;
        }
        if (f.btn) f.btn.style.transform = `translate(${f.x}px, ${f.y}px) scale(${f.s})`;
        if (f.hold) placeTip(f);
      }
      quiet = busy ? 0 : quiet + 1;
      if (still ? dt === 0 : quiet < 30) start(); else { last = 0; quiet = 0; }
    };
    const start = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };
    kick.current = (stir = false) => {
      if (stir && !reduced.current) {
        const now = performance.now();
        /* each fish leaves at its own moment inside the first second, then swims once */
        if (now >= stirUntil) {
          fish.forEach(f => { f.next = now + rnd(0, 900); });
          stirUntil = now + 1000;
        }
      }
      start();
    };
    const bowl = bowlRef.current;
    const io = typeof IntersectionObserver !== "undefined" && bowl
      ? new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) kick.current(); else { cancelAnimationFrame(raf); raf = 0; last = 0; quiet = 0; }
      })
      : null;
    if (io && bowl) io.observe(bowl);
    kick.current();
    return () => { io?.disconnect(); cancelAnimationFrame(raf); kick.current = () => {}; };
  }, [fishR]);

  /* hold: the avatar stops, dips, then springs up; its ring and name arrive with it */
  const hold = (id: Person["id"], on: boolean) => {
    const f = fish.get(id);
    if (!f || f.leaving || f.hold === on) return;
    f.hold = on;
    if (on) { f.sv -= 1.6; placeTip(f); setTipName(f.p.name.split(" ")[0]); setHeldId(id); }
    else { f.press = false; setHeldId(h => (h === id ? null : h)); }
    kick.current();
  };
  const press = (id: Person["id"], on: boolean) => {
    const f = fish.get(id);
    if (!f) return;
    f.press = on;
    kick.current();
  };

  const release = () => {
    if (picked.current != null) hold(picked.current, false);
    picked.current = null;
  };
  /* one finger target for the whole bowl: the closest avatar or dot wins */
  const pick = (clientX: number, clientY: number) => {
    const bowl = bowlRef.current!, b = bowl.getBoundingClientRect();
    const x = clientX - b.left - bowl.clientLeft, y = clientY - b.top - bowl.clientTop;
    let best: Fish | null = null, near = 44;
    fish.forEach(f => {
      const d = Math.hypot(f.x - x, f.y - y);
      if (!f.leaving && d < near) { near = d; best = f; }
    });
    const hit = best as Fish | null;
    if (!hit) { release(); return false; }
    if (picked.current !== hit.p.id) { release(); picked.current = hit.p.id; hold(hit.p.id, true); }
    return true;
  };
  const onDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    touched.current = e.pointerType !== "mouse";
    if (touched.current) finger.current = { x: e.clientX, y: e.clientY, slide: false };
  };
  const onMove = (e: ReactPointerEvent<HTMLUListElement>) => {
    const d = finger.current;
    if (!d) return;
    const dx = Math.abs(e.clientX - d.x);
    if (dx > 8 && dx > Math.abs(e.clientY - d.y)) d.slide = true;
    if (d.slide) pick(e.clientX, e.clientY);
  };
  const onUp = (e: ReactPointerEvent<HTMLUListElement>) => {
    if (!finger.current) return;
    finger.current = null;
    if (!pick(e.clientX, e.clientY)) kick.current(true);
  };

  useEffect(() => {
    if (heldId == null) return;
    const outside = (e: Event) => { if (!bowlRef.current?.contains(e.target as Node)) release(); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [heldId]);

  const renderFish = (p: Person, gone: boolean) => {
    const dot = !gone && dots.has(p.id);
    const cls = [
      s.fish, dot && s.dot, gone && s.gone, p.state === "active" && s.active, p.state === "idle" && s.idle, heldId === p.id && s.held,
    ].filter(Boolean).join(" ");
    const f = fish.get(p.id);
    return (
      <li key={p.id} className={s.item}>
        <button
          ref={el => { const r = fish.get(p.id); if (r) r.btn = el; }}
          type="button"
          className={cls}
          style={{ transform: f ? `translate(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px) scale(${f.s.toFixed(3)})` : undefined }}
          tabIndex={gone ? -1 : 0}
          aria-label={p.name}
          onPointerEnter={e => { if (e.pointerType === "mouse") { touched.current = false; release(); hold(p.id, true); } }}
          onPointerLeave={e => { if (e.pointerType === "mouse") hold(p.id, false); }}
          onPointerDown={e => { if (e.pointerType === "mouse") press(p.id, true); }}
          onPointerUp={() => press(p.id, false)}
          onPointerCancel={() => press(p.id, false)}
          onFocus={e => { if (e.currentTarget.matches(":focus-visible")) touched.current = false; hold(p.id, true); }}
          onBlur={() => hold(p.id, false)}
        >
          <span className={s.face} aria-hidden="true">{initialsOf(p)}</span>
        </button>
      </li>
    );
  };

  /* tab order: alphabetical, full avatars before the school */
  const byName = (a: Person, b: Person) => a.name.localeCompare(b.name, "en");
  const full = people.filter(p => !dots.has(p.id)).sort(byName);
  const school = people.filter(p => dots.has(p.id)).sort(byName);

  const vars = { "--pb-w": dims.w + "px", "--pb-h": dims.h + "px", "--pb-r": dims.r + "px", "--pb-fish": fishR + "px" } as CSSProperties;

  return (
    <div className={[s.pb, className].filter(Boolean).join(" ")} style={vars}>
      <ul
        ref={bowlRef}
        className={s.bowl}
        aria-label={ariaLabel}
        onPointerEnter={e => { if (e.pointerType === "mouse") kick.current(true); }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => { finger.current = null; }}
        onMouseDown={e => { if (touched.current) e.preventDefault(); }}
        onFocus={() => { pausedRef.current = true; }}
        onBlur={() => { pausedRef.current = false; kick.current(); }}
      >
        {leaving.map(p => renderFish(p, true))}
        {full.map(p => renderFish(p, false))}
        {school.map(p => renderFish(p, false))}
      </ul>
      <div ref={tipRef} className={[s.tip, heldId != null && s.on].filter(Boolean).join(" ")} aria-hidden="true">
        <span className={s.tag}>{tipName}</span>
      </div>
      <div className={s.sr} aria-live="polite">{announcement}</div>
    </div>
  );
}

export default PresenceBowl;
