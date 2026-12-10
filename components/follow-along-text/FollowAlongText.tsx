// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { Fragment, useEffect, useMemo, useRef } from "react";
import "./FollowAlongText.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-follow-along-text-root",
  text: "maito-follow-along-text-text",
  marker: "maito-follow-along-text-marker",
  ph: "maito-follow-along-text-ph",
  w: "maito-follow-along-text-w",
  ahead: "maito-follow-along-text-ahead",
  ready: "maito-follow-along-text-ready",
  sr: "maito-follow-along-text-sr",
};

export type FollowAlongTextProps = {
  /** Whether the reading clock runs. */
  playing?: boolean;
  /** Counter: every increase jumps to the previous phrase. */
  prev?: number;
  /** Counter: every increase jumps to the next phrase. */
  next?: number;
  /** The passage to read along. */
  script?: string;
  className?: string;
};

export const DEFAULT_SCRIPT =
  "Motion tells a story. When something slides into place, you understand where it came from and where it is going. When it just appears, your head has to guess.";

type Word = { index: number; phrase: number; text: string; start: number };
type Phrase = { index: number; start: number; words: Word[] };
type Model = { words: Word[]; phrases: Phrase[]; total: number };
type Box = { x: number; y: number; w: number; h: number };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const KEYS = ["x", "y", "w", "h"] as const;
/* marker spring: slightly underdamped, so it overshoots a little and rests */
const STIFF = 420, DAMP = 30;
const BASE_W = 48, BASE_H = 24, RADIUS = 8;

/* phrases > words, each word with a start time at a reading pace */
function buildModel(script: string): Model {
  const words: Word[] = [], phrases: Phrase[] = [];
  let clock = 0;
  script.trim().split(/(?<=[.!?])\s+/).forEach((sentence) => {
    const ph: Phrase = { index: phrases.length, start: clock, words: [] };
    sentence.split(/\s+/).filter(Boolean).forEach((token) => {
      const len = token.replace(/[^\p{L}\p{N}]/gu, "").length;
      const w: Word = { index: words.length, phrase: ph.index, text: token, start: clock };
      clock += 0.14 + 0.05 * len;
      clock += /[,:;]$/.test(token) ? 0.22 : /[.!?]$/.test(token) ? 0.45 : 0;
      ph.words.push(w);
      words.push(w);
    });
    if (ph.words.length) phrases.push(ph);
  });
  return { words, phrases, total: Math.max(1, clock) };
}

type Engine = { jump: (dir: number) => void; setPlaying: (on: boolean) => void };

export function FollowAlongText({
  playing = true,
  prev = 0,
  next = 0,
  script = DEFAULT_SCRIPT,
  className,
}: FollowAlongTextProps) {
  const model = useMemo(() => buildModel(script.trim() ? script : DEFAULT_SCRIPT), [script]);
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const first = useRef(playing);
  const seen = useRef({ prev, next, playing });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const { words, phrases, total } = model;
    const text = el.querySelector<HTMLElement>("." + s.text)!;
    const marker = el.querySelector<HTMLElement>("." + s.marker)!;
    const live = el.querySelector<HTMLElement>("." + s.sr)!;
    const wordEls = [...el.querySelectorAll<HTMLElement>("[data-w]")];
    const phraseEls = [...el.querySelectorAll<HTMLElement>("[data-ph]")];
    const ac = new AbortController();
    const on = { signal: ac.signal };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* reduced motion: the finished state, nothing runs */
    const still = reduced.matches;
    const state = {
      t: still ? total : 0,
      word: still ? words.length - 1 : 0,
      playing: first.current && !still,
    };

    /* at rest nothing moves: on mount the clock reads the first phrase and waits;
       the first press (a word, a phrase, a jump, play) lets it run to the end */
    let armed = false;
    const hold = phrases.length > 1 ? phrases[1].start - 0.001 : total;
    const running = () => state.playing && state.t < (armed ? total : hold);

    const wordAt = (t: number) => {
      let lo = 0, hi = words.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (words[mid].start <= t) lo = mid; else hi = mid - 1;
      }
      return lo;
    };

    /* words ahead of the marker are dim; only the changed range is touched */
    let painted = 0;
    const paintWords = (word: number) => {
      const a = Math.min(painted, word), b = Math.max(painted, word);
      for (let i = a; i <= b; i++) wordEls[i].classList.toggle(s.ahead, i > word);
      painted = word;
    };

    /* marker: one layer moved with transform by a spring that keeps its velocity */
    let target: Box | null = null;
    let current: Box | null = null;
    const vel: Box = { x: 0, y: 0, w: 0, h: 0 };
    let snap = true;
    const measure = () => {
      const w = wordEls[state.word];
      target = { x: w.offsetLeft - 6, y: w.offsetTop - 1, w: w.offsetWidth + 12, h: w.offsetHeight + 2 };
    };
    const draw = () => {
      if (!current) return;
      const sx = Math.max(4, current.w) / BASE_W, sy = Math.max(4, current.h) / BASE_H;
      marker.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) scale(${sx}, ${sy})`;
      marker.style.borderRadius = `${RADIUS / sx}px / ${RADIUS / sy}px`;
    };
    const stepMarker = (dt: number) => {
      if (!target) return false;
      if (snap || reduced.matches || !current) {
        current = { ...target };
        KEYS.forEach((k) => { vel[k] = 0; });
        snap = false;
        draw();
        return false;
      }
      let left = dt;
      while (left > 0) {
        const h = Math.min(left, 1 / 120);
        left -= h;
        for (const k of KEYS) {
          vel[k] += (-STIFF * (current[k] - target[k]) - DAMP * vel[k]) * h;
          current[k] += vel[k] * h;
        }
      }
      let moving = false;
      for (const k of KEYS) {
        if (Math.abs(target[k] - current[k]) < 0.2 && Math.abs(vel[k]) < 4) { current[k] = target[k]; vel[k] = 0; }
        else moving = true;
      }
      draw();
      return moving;
    };

    /* the loop runs only while something moves and the piece is on screen */
    let raf = 0, last = 0, visible = true;
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

    const say = (msg: string) => { live.textContent = msg; };
    const setWord = (word: number) => {
      if (word === state.word) return;
      state.word = word;
      paintWords(word);
      measure();
    };
    /* a jump winds up first: the marker backs off a little, then flies */
    const seek = (t: number) => {
      armed = true;
      state.t = clamp(t, 0, total);
      const before = target;
      setWord(wordAt(state.t));
      if (before && target && current && !reduced.matches) {
        const dx = target.x - current.x, dy = target.y - current.y;
        if (Math.abs(dx) > 24) vel.x -= Math.sign(dx) * 240;
        else if (Math.abs(dy) > 8) vel.y -= Math.sign(dy) * 160;
      }
      kick();
    };

    function frame(ts: number) {
      raf = 0;
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0;
      last = ts;
      if (running()) {
        const t = armed ? state.t + dt : Math.min(hold, state.t + dt);
        if (t >= total) {
          state.t = total;
          state.playing = false;
          setWord(words.length - 1);
          say("Finished");
        } else {
          state.t = t;
          setWord(wordAt(t));
        }
      }
      const busy = stepMarker(dt) || running();
      if (busy) raf = requestAnimationFrame(frame); else last = 0;
    }

    const layout = () => {
      measure();
      snap = true;
      stepMarker(0);
    };

    engine.current = {
      jump(dir) {
        const cur = phrases[words[state.word].phrase];
        let i = cur.index;
        if (dir > 0) i += 1; else if (state.t - cur.start <= 1.5) i -= 1;
        seek(phrases[clamp(i, 0, phrases.length - 1)].start);
      },
      setPlaying(want) {
        if (reduced.matches) return;
        if (want) armed = true;
        if (want && state.t >= total - 0.01) {
          state.t = 0;
          setWord(0);
        }
        if (want !== state.playing) say(want ? "Playing" : "Paused");
        state.playing = want;
        kick();
      },
    };

    /* tap a word to jump to it */
    text.addEventListener("click", (e) => {
      const w = (e.target as HTMLElement).closest<HTMLElement>("[data-w]");
      if (!w || window.getSelection()?.toString()) return;
      seek(words[+w.dataset.w!].start);
    }, on);
    /* phrases: arrows move the focus, Enter jumps */
    text.addEventListener("keydown", (e) => {
      const ph = (e.target as HTMLElement).closest<HTMLElement>("[data-ph]");
      if (!ph) return;
      const i = phraseEls.indexOf(ph);
      const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      if (step) {
        e.preventDefault();
        phraseEls[clamp(i + step, 0, phrases.length - 1)].focus();
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        seek(phrases[i].start);
      }
    }, on);
    text.addEventListener("focusin", (e) => {
      const ph = (e.target as HTMLElement).closest<HTMLElement>("[data-ph]");
      if (ph) phraseEls.forEach((x) => { x.tabIndex = x === ph ? 0 : -1; });
    }, on);

    let resizeFrame = 0, lastW = 0, lastH = 0;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width === lastW && height === lastH) return;
      lastW = width; lastH = height;
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(layout);
    });
    ro.observe(text);
    /* off-screen: the loop stops and the clock holds; back on screen it carries on */
    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) kick(); else { cancelAnimationFrame(raf); raf = 0; last = 0; }
      })
      : null;
    io?.observe(el);

    /* start */
    paintWords(state.word);
    say("");
    let dead = false;
    const begin = () => {
      if (dead) return;
      layout();
      el.classList.add(s.ready);
      if (state.playing) kick();
    };
    if (document.fonts?.ready) document.fonts.ready.then(begin); else begin();

    return () => {
      dead = true;
      ac.abort();
      ro.disconnect();
      io?.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeFrame);
      el.classList.remove(s.ready);
      engine.current = null;
    };
  }, [model]);

  useEffect(() => {
    if (seen.current.playing === playing) return;
    seen.current.playing = playing;
    engine.current?.setPlaying(playing);
  }, [playing]);
  useEffect(() => {
    if (seen.current.prev === prev) return;
    seen.current.prev = prev;
    engine.current?.jump(-1);
  }, [prev]);
  useEffect(() => {
    if (seen.current.next === next) return;
    seen.current.next = next;
    engine.current?.jump(1);
  }, [next]);

  return (
    <div
      ref={root}
      className={`${s.root}${className ? " " + className : ""}`}
      role="group"
      aria-label="Follow-along text"
    >
      <div className={s.text}>
        <i className={s.marker} aria-hidden="true" />
        {model.phrases.map((ph, k) => (
          <Fragment key={ph.index}>
            <span className={s.ph} data-ph="" role="button" tabIndex={ph.index === 0 ? 0 : -1}>
              {ph.words.map((w, j) => (
                <Fragment key={w.index}>
                  <span className={`${s.w}${w.index > 0 ? " " + s.ahead : ""}`} data-w={w.index}>{w.text}</span>
                  {j < ph.words.length - 1 ? " " : ""}
                </Fragment>
              ))}
            </span>
            {k < model.phrases.length - 1 ? " " : ""}
          </Fragment>
        ))}
      </div>
      <p className={s.sr} aria-live="polite" />
    </div>
  );
}

export default FollowAlongText;
