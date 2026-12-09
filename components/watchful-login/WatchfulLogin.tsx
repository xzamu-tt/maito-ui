// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import "./WatchfulLogin.css";
import "../../tokens.css";

export type WatchfulLoginProps = {
  /** Let the eyes work as the button that shows the password. */
  reveal?: boolean;
  className?: string;
};

const STIFF = 340, DAMP = 21, ANTICIPATE_MS = 90;
const LOOK_FROM = -4, LOOK_SPAN = 6;

export function WatchfulLogin({ reveal = true, className }: WatchfulLoginProps) {
  const [value, setValue] = useState("");
  const [focus, setFocus] = useState(false);
  const [show, setShow] = useState(false);
  const [gaze, setGaze] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const canvas = useRef<CanvasRenderingContext2D | null>(null);
  const sim = useRef({ x: 0, vx: 0, tx: 0, lid: 1, vl: 0, tl: 1, raf: 0, last: 0 });
  const first = useRef(true);

  const open = show && reveal;
  const closed = focus && !open;
  const targetX = open && focus ? LOOK_FROM + gaze * LOOK_SPAN : 0;

  /* one spring loop for pupils and lids; it stops when both rest */
  const drive = () => {
    const s = sim.current, el = rootRef.current;
    if (!el) return;
    const paint = () => {
      el.style.setProperty("--wl-x", `${s.x.toFixed(2)}px`);
      el.style.setProperty("--wl-lid", Math.max(0.04, s.lid).toFixed(3));
    };
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf); s.raf = 0;
      s.x = s.tx; s.lid = s.tl; s.vx = s.vl = 0;
      paint();
      return;
    }
    if (s.raf) return;
    s.last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.032, s.last ? (now - s.last) / 1000 : 0.016);
      s.last = now;
      s.vx += ((s.tx - s.x) * STIFF - s.vx * DAMP) * dt; s.x += s.vx * dt;
      s.vl += ((s.tl - s.lid) * STIFF - s.vl * DAMP) * dt; s.lid += s.vl * dt;
      const still =
        Math.abs(s.tx - s.x) < 0.02 && Math.abs(s.vx) < 0.2 &&
        Math.abs(s.tl - s.lid) < 0.002 && Math.abs(s.vl) < 0.02;
      if (still) { s.x = s.tx; s.lid = s.tl; s.vx = s.vl = 0; s.raf = 0; paint(); return; }
      paint();
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  };

  useEffect(() => { sim.current.tx = targetX; drive(); }, [targetX]);

  /* the lids wind up the other way first, then commit */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const s = sim.current;
    s.tl = closed ? 1.16 : 0;
    drive();
    const t = setTimeout(() => { s.tl = closed ? 0.1 : 1; drive(); }, ANTICIPATE_MS);
    return () => { clearTimeout(t); s.tl = closed ? 0.1 : 1; };
  }, [closed]);

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  /* the pupils follow the text caret */
  const followCaret = (el: HTMLInputElement) => {
    if (!canvas.current) canvas.current = document.createElement("canvas").getContext("2d");
    const ctx = canvas.current;
    if (!ctx) return;
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const upto = el.value.slice(0, el.selectionStart ?? el.value.length);
    const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    setGaze(Math.min(1, ctx.measureText(upto).width / Math.max(1, room)));
  };

  const eyes = (
    <>
      {[0, 1].map((i) => (
        <span key={i} className="maito-watchful-login-socket">
          <span className="maito-watchful-login-eye">
            <span className="maito-watchful-login-pupil" />
          </span>
          <span className="maito-watchful-login-lash" />
        </span>
      ))}
    </>
  );

  return (
    <div
      ref={rootRef}
      className={["maito-watchful-login", className].filter(Boolean).join(" ")}
      data-open={open || undefined}
    >
      <div className="maito-watchful-login-field">
        <input
          ref={inputRef}
          className="maito-watchful-login-input"
          name="password"
          type={open ? "text" : "password"}
          autoComplete="current-password"
          spellCheck={false}
          placeholder="Password"
          aria-label="Password"
          value={value}
          onChange={(e) => { setValue(e.target.value); followCaret(e.target); }}
          onFocus={(e) => { setFocus(true); followCaret(e.target); }}
          onBlur={() => setFocus(false)}
          onKeyUp={(e) => followCaret(e.currentTarget)}
          onClick={(e) => followCaret(e.currentTarget)}
          onSelect={(e) => followCaret(e.currentTarget)}
          onKeyDown={(e) => { if (e.key === "Escape") setShow(false); }}
        />
        {reveal ? (
          <button
            type="button"
            className="maito-watchful-login-eyes maito-watchful-login-peek"
            aria-pressed={show}
            aria-label="Show password"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => { setShow((s) => !s); inputRef.current?.focus(); }}
          >
            {eyes}
          </button>
        ) : (
          <span className="maito-watchful-login-eyes" aria-hidden="true">{eyes}</span>
        )}
      </div>
      <div className="maito-watchful-login-sr" aria-live="polite">
        {open ? "Password shown" : focus ? "Password hidden" : ""}
      </div>
    </div>
  );
}
