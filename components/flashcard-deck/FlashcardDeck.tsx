// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./FlashcardDeck.css";
import "../../tokens.css";

export type FlashcardDeckFront = "term" | "definition";
export type Flashcard = { term: string; definition: string };

export type FlashcardDeckProps = {
  /** Which side faces up first. */
  front?: FlashcardDeckFront;
  /** How many cards from the deck to review. */
  count?: number;
  /** Counter: each increase restarts the deck. */
  reset?: number;
  cards?: Flashcard[];
  /** Called when the last card is answered, with the number known. */
  onFinish?: (known: number, total: number) => void;
  className?: string;
};

export const DEFAULT_CARDS: Flashcard[] = [
  { term: "Neuron", definition: "Cell that carries electrical signals." },
  { term: "Synapse", definition: "Gap where one neuron passes the signal on." },
  { term: "Axon", definition: "Long fiber that carries the impulse." },
  { term: "Myelin", definition: "Sheath that insulates the axon." },
  { term: "Hormone", definition: "Chemical messenger carried in the blood." },
  { term: "Gland", definition: "Organ that makes and releases hormones." },
  { term: "Receptor", definition: "Protein that detects a signal." },
];

const ARM = 90; // px of drag that commits an answer
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function FlashcardDeck({
  front = "term",
  count = 7,
  reset = 0,
  cards = DEFAULT_CARDS,
  onFinish,
  className,
}: FlashcardDeckProps) {
  const deck = cards.slice(0, Math.max(1, Math.min(cards.length, Math.round(count))));
  const n = deck.length;
  const [step, setStep] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [live, setLive] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const known = useRef(0);
  // Physics state lives in refs: the card is moved by writing its transform directly.
  const sim = useRef({ x: 0, v: 0, raf: 0, last: 0, leaving: 0 });
  const ptr = useRef<{ id: number; start: number; grab: number; moved: boolean; px: number; pt: number } | null>(null);

  const index = step % n;
  const card = deck[index];

  const write = (x: number, fade = 1) => {
    const el = cardRef.current;
    if (!el) return;
    const p = Math.min(1, Math.abs(x) / ARM);
    el.style.transform = x ? `translate3d(${x.toFixed(2)}px,0,0) rotate(${(x / 28).toFixed(2)}deg)` : "";
    el.style.opacity = fade < 1 ? fade.toFixed(3) : "";
    el.style.setProperty("--fd-known", x > 0 ? p.toFixed(3) : "0");
    el.style.setProperty("--fd-again", x < 0 ? p.toFixed(3) : "0");
  };

  const stop = () => {
    cancelAnimationFrame(sim.current.raf);
    sim.current.raf = 0;
  };

  const advance = (yes: boolean) => {
    stop();
    sim.current.x = 0; sim.current.v = 0; sim.current.leaving = 0;
    if (yes) known.current += 1;
    const next = (index + 1) % n;
    if (next === 0) {
      onFinish?.(known.current, n);
      setLive(`Done. ${known.current} of ${n} known. ${deck[0][front]}`);
      known.current = 0;
    } else setLive(`Card ${next + 1} of ${n}: ${deck[next][front]}`);
    setFlipped(false);
    setStep((s) => s + 1);
  };

  const tick = (now: number) => {
    const s = sim.current;
    const dt = Math.min(0.032, (now - s.last) / 1000);
    s.last = now;
    if (s.leaving) {
      // Fling: keep the release velocity and accelerate off the side.
      s.v += s.leaving * 5200 * dt;
      s.x += s.v * dt;
      const exit = (cardRef.current?.offsetWidth ?? 300) * 0.9;
      const d = s.x * s.leaving;
      write(s.x, 1 - Math.max(0, Math.min(1, (d - exit * 0.35) / (exit * 0.65))));
      if (d >= exit) { advance(s.leaving > 0); return; }
    } else {
      // Return: slightly underdamped spring back to rest.
      s.v += (-190 * s.x - 17 * s.v) * dt;
      s.x += s.v * dt;
      if (Math.abs(s.x) < 0.3 && Math.abs(s.v) < 6) { s.x = 0; s.v = 0; s.raf = 0; write(0); return; }
      write(s.x);
    }
    s.raf = requestAnimationFrame(tick);
  };

  const run = () => {
    stop();
    sim.current.last = performance.now();
    sim.current.raf = requestAnimationFrame(tick);
  };

  const answer = (yes: boolean, v?: number) => {
    const s = sim.current;
    if (s.leaving) return;
    ptr.current = null;
    setPressed(false);
    if (reducedMotion()) { write(0); advance(yes); return; }
    s.leaving = yes ? 1 : -1;
    // From rest (keys): a small counter-move before the throw.
    s.v = v ?? -s.leaving * 240;
    run();
  };

  const flip = () => {
    const next = !flipped;
    setFlipped(next);
    setLive((front === "term") !== next ? card.term : card.definition);
  };

  useEffect(() => {
    stop();
    sim.current.x = 0; sim.current.v = 0; sim.current.leaving = 0;
    known.current = 0;
    ptr.current = null;
    write(0);
    setStep(0); setFlipped(false); setPressed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, front, reset]);
  useEffect(() => stop, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!sim.current.leaving) flip(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); answer(true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); answer(false); }
    else if (e.key === "Escape" && flipped) setFlipped(false);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (s.leaving || ptr.current) return;
    // Catch the card where it is, even mid-return.
    const caught = s.raf !== 0;
    stop();
    s.v = 0;
    ptr.current = { id: e.pointerId, start: e.clientX, grab: s.x, moved: caught, px: e.clientX, pt: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPressed(true);
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const p = ptr.current;
    const s = sim.current;
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.start;
    if (!p.moved && Math.abs(dx) > 6) p.moved = true;
    if (!p.moved) return;
    const dt = Math.max(1, e.timeStamp - p.pt);
    s.v = 0.7 * (((e.clientX - p.px) / dt) * 1000) + 0.3 * s.v;
    p.px = e.clientX; p.pt = e.timeStamp;
    // 1:1 up to the limit, rubber-band past it.
    const raw = p.grab + dx;
    const limit = (cardRef.current?.offsetWidth ?? 300) * 0.55;
    const over = Math.abs(raw) - limit;
    s.x = over > 0 ? Math.sign(raw) * (limit + over * 0.35) : raw;
    write(s.x);
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const p = ptr.current;
    const s = sim.current;
    if (!p || e.pointerId !== p.id) return;
    ptr.current = null;
    setPressed(false);
    if (!p.moved) {
      // pointercancel means the page is scrolling: no flip
      if (e.type === "pointerup") flip();
      else if (s.x) run();
      return;
    }
    if (e.timeStamp - p.pt > 80) s.v = 0;
    const dir = Math.sign(s.x) || Math.sign(s.v);
    const thrown = Math.abs(s.v) > 650 && Math.sign(s.v) === dir && Math.abs(s.x) > 24;
    if (e.type === "pointerup" && (Math.abs(s.x) > ARM || thrown)) { answer(dir > 0, Math.sign(s.v) === dir ? s.v : 0); return; }
    if (reducedMotion()) { s.x = 0; s.v = 0; write(0); return; }
    run();
  };

  const faces: [FlashcardDeckFront, FlashcardDeckFront] = front === "term" ? ["term", "definition"] : ["definition", "term"];
  const face = (kind: FlashcardDeckFront, back: boolean) => (
    <div
      className={"maito-flashcard-deck-face" + (back ? " maito-flashcard-deck-back" : "")}
      aria-hidden={back !== flipped}
    >
      <span className={kind === "term" ? "maito-flashcard-deck-term" : "maito-flashcard-deck-def"}>{card[kind]}</span>
    </div>
  );

  return (
    <div className={["maito-flashcard-deck", className].filter(Boolean).join(" ")}>
      <div
        key={step}
        ref={cardRef}
        className={
          "maito-flashcard-deck-card" +
          (step > 0 ? " maito-flashcard-deck-in" : "") +
          (flipped ? " maito-flashcard-deck-flipped" : "") +
          (pressed ? " maito-flashcard-deck-pressed" : "")
        }
        role="button"
        tabIndex={0}
        aria-keyshortcuts="Enter ArrowLeft ArrowRight"
        onKeyDown={onKey}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className="maito-flashcard-deck-body">
          <div className="maito-flashcard-deck-shade" aria-hidden="true" />
          <div className="maito-flashcard-deck-aura" aria-hidden="true" />
          <div className="maito-flashcard-deck-spin">
            {face(faces[0], false)}
            {face(faces[1], true)}
          </div>
          <span className="maito-flashcard-deck-tag maito-flashcard-deck-tag-known" aria-hidden="true">Known</span>
          <span className="maito-flashcard-deck-tag maito-flashcard-deck-tag-again" aria-hidden="true">Again</span>
        </div>
      </div>
      <div className="maito-flashcard-deck-answers">
        <button type="button" className="maito-flashcard-deck-answer" onClick={() => answer(false)}>Again</button>
        <button type="button" className="maito-flashcard-deck-answer maito-flashcard-deck-answer-known" onClick={() => answer(true)}>Known</button>
      </div>
      <p className="maito-flashcard-deck-sr" aria-live="polite">{live}</p>
    </div>
  );
}
