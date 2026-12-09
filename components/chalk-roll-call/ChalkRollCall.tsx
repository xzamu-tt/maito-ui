// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import "./ChalkRollCall.css";
import "../../tokens.css";

export interface ChalkRollCallProps {
  /** People who signed before. */
  count?: number;
  /** Text in the empty field. */
  placeholder?: string;
}

type Batch = { id: number; text: string };

const useIsoLayoutEffect = typeof document !== "undefined" ? useLayoutEffect : useEffect;

/** One batch of letters that peel off the field and fly into the counter. */
function Flight({ text, target, onLand, onDone }: { text: string; target: () => HTMLElement | null; onLand: () => void; onDone: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cb = useRef({ onLand, onDone });
  cb.current = { onLand, onDone };

  useIsoLayoutEffect(() => {
    const host = ref.current, goal = target();
    if (!host || !goal) { cb.current.onLand(); cb.current.onDone(); return; }
    const g = goal.getBoundingClientRect();
    const gx = g.left + g.width / 2, gy = g.top + g.height / 2;
    const letters = Array.from(host.children) as HTMLElement[];
    const step = Math.min(40, 240 / Math.max(letters.length, 1));
    let landed = false;
    const anims = letters.map((el, i) => {
      const r = el.getBoundingClientRect();
      const dx = gx - (r.left + r.width / 2), dy = gy - (r.top + r.height / 2);
      const a = el.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1, filter: "blur(0)", easing: "cubic-bezier(.22,1,.36,1)" },
          { transform: "translate(0,3px) scale(1.06)", opacity: 1, filter: "blur(0)", offset: 0.2, easing: "cubic-bezier(.5,0,.3,1)" },
          { transform: `translate(${(dx * 0.55).toFixed(1)}px,${(dy - 18).toFixed(1)}px) scale(.86)`, opacity: 1, filter: "blur(0)", offset: 0.68, easing: "cubic-bezier(.4,0,.6,1)" },
          { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(.3)`, opacity: 0, filter: "blur(2px)" },
        ],
        { duration: 460, delay: i * step, fill: "both" },
      );
      if (i === 0) a.finished.then(() => { landed = true; cb.current.onLand(); }, () => {});
      return a;
    });
    const last = anims[anims.length - 1];
    last?.finished.then(() => cb.current.onDone(), () => {});
    return () => { anims.forEach((a) => a.cancel()); if (!landed) cb.current.onLand(); };
  }, [target]);

  return (
    <span ref={ref} className="maito-chalk-roll-call-flight" aria-hidden="true">
      {Array.from(text).map((ch, i) => <span key={i} className="maito-chalk-roll-call-letter">{ch}</span>)}
    </span>
  );
}

export function ChalkRollCall({ count = 128, placeholder = "Your name" }: ChalkRollCallProps) {
  const id = useId();
  const [value, setValue] = useState("");
  const [signed, setSigned] = useState(0);
  const [batches, setBatches] = useState<Batch[]>([]);
  const seq = useRef(0);
  const badge = useRef<HTMLSpanElement>(null);
  const target = useRef(() => badge.current).current;

  const total = Math.max(0, Math.round(count)) + signed;
  const digits = Array.from(String(total));

  function sign(e: FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;
    setValue("");
    const still = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) setSigned((s) => s + 1);
    else setBatches((b) => [...b, { id: ++seq.current, text }]);
  }

  return (
    <div className="maito-chalk-roll-call">
      <form className="maito-chalk-roll-call-field" onSubmit={sign}>
        <input
          id={id}
          className="maito-chalk-roll-call-input"
          type="text"
          value={value}
          maxLength={20}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          placeholder={placeholder}
          aria-label="Sign your name"
          onChange={(e) => setValue(e.target.value)}
        />
        {batches.map((b) => (
          <Flight
            key={b.id}
            text={b.text}
            target={target}
            onLand={() => setSigned((s) => s + 1)}
            onDone={() => setBatches((list) => list.filter((x) => x.id !== b.id))}
          />
        ))}
        <span ref={badge} className="maito-chalk-roll-call-count" aria-hidden="true">
          {signed > 0 && <span key={signed} className="maito-chalk-roll-call-aurora" />}
          <span className="maito-chalk-roll-call-digits">
            {digits.map((d, i) => {
              const place = digits.length - 1 - i;
              return (
                <span key={place} className="maito-chalk-roll-call-digit">
                  <span className="maito-chalk-roll-call-strip" style={{ transform: `translateY(${-Number(d) * 10}%)`, transitionDelay: `${place * 40}ms` }}>
                    {"0123456789".split("").map((n) => <span key={n} className="maito-chalk-roll-call-num">{n}</span>)}
                  </span>
                </span>
              );
            })}
          </span>
        </span>
        <span className="maito-chalk-roll-call-live" role="status" aria-live="polite">{total} signed</span>
      </form>
    </div>
  );
}
