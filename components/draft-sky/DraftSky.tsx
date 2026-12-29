// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./DraftSky.css";
import "../../tokens.css";

export type Draft = {
  id: string;
  text: string;
};

export type DraftSkyProps = {
  /** How many of the sample drafts start above the field. */
  drafts?: number;
  placeholder?: string;
  /** Bump to bring back the starting drafts. */
  reset?: number;
  items?: Draft[];
  onSend?: (text: string) => void;
  ariaLabel?: string;
};

export const DEFAULT_DRAFTS: Draft[] = [
  { id: "d1", text: "Not sure this is right, but here is my take on the plan" },
  { id: "d2", text: "Thanks! I'll send the files once they are ready" },
  { id: "d3", text: "Can we move the call to Thursday?" },
  { id: "d4", text: "Hey, about Friday…" },
  { id: "d5", text: "Quick question on the invoice: the total looks off, can you check line three" },
  { id: "d6", text: "Running late, start without me" },
];

const c = (n: string) => `maito-draft-sky-${n}`;

const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const FEEDBACK = "cubic-bezier(.22,1,.36,1)";
const FALL = "cubic-bezier(.55,0,.8,.3)";

const firstLine = (text: string) => text.trim().split("\n")[0];
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function startDrafts(items: Draft[], n: number): Draft[] {
  const k = Math.min(items.length, Math.max(0, Math.round(n)));
  return items.slice(items.length - k);
}

export function DraftSky({
  drafts = 4,
  placeholder = "Write a message",
  reset = 0,
  items = DEFAULT_DRAFTS,
  onSend,
  ariaLabel = "Message with drafts",
}: DraftSkyProps) {
  const [pills, setPills] = useState<Draft[]>(() => startDrafts(items, drafts));
  const [text, setText] = useState("");
  const [live, setLive] = useState("");

  const shelfRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pillRefs = useRef(new Map<string, HTMLButtonElement>());
  const textRef = useRef("");
  const typing = useRef<{ full: string; timer: number } | null>(null);
  const leaving = useRef(new Set<string>());
  const before = useRef(new Map<string, { x: number; y: number }>());
  const born = useRef<string | null>(null);
  const focusNext = useRef<string | null>(null);
  const seq = useRef(0);
  const firstReset = useRef(true);

  useEffect(
    () => () => {
      if (typing.current) window.clearInterval(typing.current.timer);
    },
    [],
  );

  useEffect(() => {
    if (firstReset.current) {
      firstReset.current = false;
      return;
    }
    leaving.current.clear();
    setPills(startDrafts(items, drafts));
  }, [drafts, reset, items]);

  const say = (msg: string) => setLive((p) => (p === msg ? `${msg} ` : msg));

  /* where every pill is on screen now, mid-flight included, so a reflow starts from there */
  const snap = () => {
    const shelf = shelfRef.current?.getBoundingClientRect();
    before.current.clear();
    if (!shelf) return;
    pillRefs.current.forEach((el, id) => {
      const r = el.getBoundingClientRect();
      before.current.set(id, { x: r.left - shelf.left, y: r.top - shelf.top });
    });
  };

  /* offset from a pill to the place in the field where its text starts */
  const toField = (el: HTMLElement) => {
    const f = fieldRef.current?.getBoundingClientRect();
    if (!f) return { x: 0, y: 40 };
    return { x: f.left + 6 - (el.offsetLeft + (shelfRef.current?.getBoundingClientRect().left ?? 0)), y: f.top + 8 - (el.offsetTop + (shelfRef.current?.getBoundingClientRect().top ?? 0)) };
  };

  useLayoutEffect(() => {
    const old = before.current;
    const id = born.current;
    born.current = null;
    if (still()) {
      old.clear();
      return;
    }
    pillRefs.current.forEach((el, key) => {
      if (key === id) {
        const d = toField(el);
        el.animate(
          [
            { transform: `translate(${d.x}px, ${d.y}px) scale(.9)`, opacity: 0 },
            { opacity: 1, offset: 0.35 },
            { transform: "translate(0, 0) scale(1)", opacity: 1 },
          ],
          { duration: 480, easing: SPRING },
        );
        return;
      }
      const was = old.get(key);
      if (!was) return;
      const dx = was.x - el.offsetLeft;
      const dy = was.y - el.offsetTop;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      el.getAnimations().forEach((a) => a.id === "flip" && a.cancel());
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], {
        id: "flip",
        duration: 600,
        easing: "ease-in-out",
      });
    });
    old.clear();
  }, [pills]);

  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    pillRefs.current.get(id)?.focus();
  });

  /* the field gives under a pill, or pushes one off, then springs back */
  const bump = (by: number, glow: boolean) => {
    if (still()) return;
    fieldRef.current?.animate(
      [
        { transform: "translateY(0)", easing: FEEDBACK },
        { transform: `translateY(${by}px)`, offset: 0.28, easing: SPRING },
        { transform: "translateY(0)" },
      ],
      { duration: 520 },
    );
    if (glow)
      glowRef.current?.animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], {
        duration: 800,
        easing: "ease-in-out",
      });
  };

  const stopTyping = () => {
    const t = typing.current;
    if (!t) return textRef.current;
    window.clearInterval(t.timer);
    typing.current = null;
    textRef.current = t.full;
    setText(t.full);
    return t.full;
  };

  const write = (v: string) => {
    textRef.current = v;
    setText(v);
  };

  /* the text in the field goes up as a pill */
  const condense = (quiet?: boolean) => {
    const full = stopTyping().trim();
    if (!full) return;
    const pill: Draft = { id: `n${++seq.current}`, text: full };
    born.current = pill.id;
    snap();
    setPills((p) => [...p, pill]);
    write("");
    if (!quiet) {
      bump(2, false);
      say("Draft saved");
    }
  };

  const typeIn = (full: string) => {
    const f = inputRef.current;
    if (still()) {
      write(full);
      f?.focus();
      return;
    }
    let i = 0;
    const step = Math.max(1, Math.ceil(full.length / 18));
    const timer = window.setInterval(() => {
      i = Math.min(full.length, i + step);
      write(full.slice(0, i));
      if (i < full.length) return;
      window.clearInterval(timer);
      typing.current = null;
      f?.focus();
      f?.setSelectionRange(full.length, full.length);
    }, 24);
    typing.current = { full, timer };
  };

  const land = (d: Draft) => {
    leaving.current.delete(d.id);
    condense(true);
    snap();
    setPills((p) => p.filter((q) => q.id !== d.id));
    bump(4, true);
    typeIn(d.text);
    say("Draft back in the field");
  };

  /* a pill lifts, then drops into the field */
  const rain = (d: Draft) => {
    const el = pillRefs.current.get(d.id);
    if (leaving.current.has(d.id)) return;
    if (!el || still()) {
      land(d);
      return;
    }
    leaving.current.add(d.id);
    const to = toField(el);
    const fly = el.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1, easing: FEEDBACK },
        { transform: "translate(0, -6px) scale(1.04)", opacity: 1, offset: 0.3, easing: FALL },
        { opacity: 1, offset: 0.8 },
        { transform: `translate(${to.x}px, ${to.y}px) scale(.9)`, opacity: 0 },
      ],
      { duration: 460, fill: "forwards" },
    );
    fly.onfinish = () => land(d);
  };

  const discard = (d: Draft) => {
    if (leaving.current.has(d.id)) return;
    const i = pills.findIndex((q) => q.id === d.id);
    const next = pills[i + 1] ?? pills[i - 1];
    const drop = () => {
      leaving.current.delete(d.id);
      snap();
      setPills((p) => p.filter((q) => q.id !== d.id));
      if (next) focusNext.current = next.id;
      else inputRef.current?.focus();
    };
    say("Draft discarded");
    const el = pillRefs.current.get(d.id);
    if (!el || still()) {
      drop();
      return;
    }
    leaving.current.add(d.id);
    el.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.8)", opacity: 0 }], {
      duration: 180,
      easing: FEEDBACK,
      fill: "forwards",
    }).onfinish = drop;
  };

  const send = () => {
    const full = stopTyping().trim();
    if (!full) return;
    write("");
    onSend?.(full);
    say("Message sent");
    inputRef.current?.focus();
  };

  /* a finger has no Delete key: this throws away what is in the field */
  const clear = () => {
    stopTyping();
    write("");
    say("Draft discarded");
    inputRef.current?.focus();
  };

  const onFieldKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    } else if (e.key === "Escape") {
      e.preventDefault();
      condense();
    }
  };

  const onPillKey = (e: KeyboardEvent<HTMLButtonElement>, d: Draft) => {
    const i = pills.findIndex((q) => q.id === d.id);
    const k = e.key;
    let to: Draft | undefined;
    if (k === "ArrowRight" || k === "ArrowDown") to = pills[i + 1];
    else if (k === "ArrowLeft" || k === "ArrowUp") to = pills[i - 1];
    else if (k === "Home") to = pills[0];
    else if (k === "End") to = pills[pills.length - 1];
    else if (k === "Delete" || k === "Backspace") discard(d);
    else if (k === "Escape") inputRef.current?.focus();
    else return;
    e.preventDefault();
    if (to) pillRefs.current.get(to.id)?.focus();
  };

  return (
    <div className={c("root")} role="group" aria-label={ariaLabel}>
      <div ref={shelfRef} className={c("shelf")} role="group" aria-label="Drafts">
        {pills.map((d) => (
          <button
            key={d.id}
            ref={(el) => {
              if (el) pillRefs.current.set(d.id, el);
              else pillRefs.current.delete(d.id);
            }}
            type="button"
            className={c("pill")}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => rain(d)}
            onKeyDown={(e) => onPillKey(e, d)}
          >
            {firstLine(d.text)}
          </button>
        ))}
      </div>

      <div ref={fieldRef} className={c("field")}>
        <span ref={glowRef} className={c("glow")} aria-hidden="true" />
        <div className={c("box")}>
          <textarea
            ref={inputRef}
            className={c("input")}
            rows={2}
            value={text}
            placeholder={placeholder}
            aria-label="Message"
            onChange={(e) => {
              stopTyping();
              write(e.target.value);
            }}
            onKeyDown={onFieldKey}
            onBlur={() => {
              if (!typing.current) condense();
            }}
          />
          {text && (
            <button
              type="button"
              className={c("clear")}
              aria-label="Discard draft"
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={clear}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          )}
          <button
            type="button"
            className={`${c("send")}${text.trim() ? ` ${c("ready")}` : ""}`}
            aria-label="Send message"
            onPointerDown={(e) => e.preventDefault()}
            onClick={send}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        </div>
      </div>

      <p className={c("sr")} aria-live="polite">
        {live}
      </p>
    </div>
  );
}
