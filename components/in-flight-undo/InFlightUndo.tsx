// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./InFlightUndo.css";
import "../../tokens.css";

type Phase = "idle" | "fly" | "catch" | "back" | "done";

const P = "maito-in-flight-undo";
const BALL = 40, INSET = 8, APEX = 60; // ball size, inset in the pill, height of the arc
const WIND_MS = 240, CATCH_MS = 160, BACK_MS = 460;

const cx = (...c: (string | false)[]) => c.filter(Boolean).join(" ");
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/* ease out with a small overshoot: the ball passes its seat and comes back */
const outBack = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

export function InFlightUndo({
  seconds = 6,
  send = 0,
}: {
  seconds?: number;
  send?: number;
}) {
  const secs = Math.max(3, Math.min(10, Math.round(seconds)));

  const [phase, setPhase] = useState<Phase>("idle");
  const [left, setLeft] = useState(secs);
  const [pops, setPops] = useState(0);
  const [msg, setMsg] = useState("");

  const boxRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLSpanElement>(null);
  const glyphRef = useRef<SVGSVGElement>(null);
  /* the flight lives outside React: one rAF loop writes transforms */
  const sim = useRef({ ph: "idle" as Phase, f: 0, el: 0, wind: -1, sAt: 0, t0: 0, last: 0, raf: 0, left: secs, reduced: false });
  const dur = useRef(secs * 1000);
  dur.current = secs * 1000;
  const lastSend = useRef(send);

  const paint = () => {
    const m = sim.current, box = boxRef.current, ball = ballRef.current;
    if (!box || !ball) return;
    const f = m.reduced ? (m.ph === "done" ? 1 : 0) : m.f;
    const span = box.offsetWidth - BALL - INSET * 2;
    /* anticipation: a short pull back before the ball leaves */
    const k = m.wind < 0 || m.reduced ? 1 : clamp((m.el - m.wind) / WIND_MS);
    const x = f * span - 7 * Math.sin(Math.PI * k);
    const y = Math.min(0, -4 * APEX * f * (1 - f));
    ball.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    const tilt = (Math.atan2(-4 * APEX * (1 - 2 * f), span || 1) * 180) / Math.PI;
    if (glyphRef.current) glyphRef.current.style.transform = `rotate(${(tilt * clamp(Math.min(f, 1 - f) * 8)).toFixed(1)}deg)`;
  };

  const go = (ph: Phase) => { sim.current.ph = ph; setPhase(ph); };

  const step = (t: number) => {
    const m = sim.current;
    m.raf = 0;
    const dt = Math.min(64, t - m.last);
    m.last = t;
    if (m.ph === "fly") {
      m.el += dt;
      m.f = clamp(m.el / dur.current);
      const l = Math.max(1, Math.ceil((dur.current - m.el) / 1000));
      if (l !== m.left) { m.left = l; setLeft(l); }
      if (m.el >= dur.current) { m.f = 1; go("done"); setMsg("Sent."); }
    } else if (m.ph === "catch") {
      if (t - m.t0 >= CATCH_MS) { m.t0 = t; go("back"); }
    } else if (m.ph === "back") {
      const k = clamp((t - m.t0) / BACK_MS);
      m.f = m.sAt * (1 - outBack(k));
      if (k >= 1) { m.f = 0; go("idle"); setMsg("Undone."); }
    }
    paint();
    if (m.ph === "fly" || m.ph === "catch" || m.ph === "back") m.raf = requestAnimationFrame(step);
  };
  const stepRef = useRef(step);
  stepRef.current = step;

  const loop = () => {
    const m = sim.current;
    if (m.raf) return;
    m.last = performance.now();
    m.raf = requestAnimationFrame((t) => stepRef.current(t));
  };

  /* leaves from wherever the ball is, so a launch during the return never snaps */
  const launch = () => {
    const m = sim.current;
    m.f = clamp(m.f);
    m.el = m.f * dur.current;
    m.wind = m.ph === "idle" ? m.el : -1;
    m.left = Math.max(1, Math.ceil((dur.current - m.el) / 1000));
    setLeft(m.left);
    go("fly");
    setMsg(`Sending in ${m.left} seconds. Escape to undo.`);
    loop();
  };

  const grab = () => {
    const m = sim.current;
    if (m.ph !== "fly") return;
    m.sAt = m.f;
    m.t0 = performance.now();
    if (m.reduced) { m.f = 0; go("idle"); setMsg("Undone."); paint(); return; }
    go("catch");
    loop();
  };

  const reset = () => {
    const m = sim.current;
    m.f = 0;
    m.wind = -1;
    go("idle");
    setPops((p) => p + 1);
    paint();
  };

  const press = () => {
    const ph = sim.current.ph;
    if (ph === "idle" || ph === "back") launch();
    else if (ph === "fly") grab();
    else if (ph === "done") { reset(); setMsg("Ready."); }
  };

  /* the `send` action launches the ball */
  useEffect(() => {
    if (send === lastSend.current) return;
    lastSend.current = send;
    const ph = sim.current.ph;
    if (ph === "done") reset();
    if (ph !== "fly" && ph !== "catch") launch();
  }, [send]);

  useEffect(() => {
    const m = sim.current;
    const mq = typeof matchMedia === "undefined" ? null : matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { m.reduced = !!mq?.matches; paint(); };
    sync();
    mq?.addEventListener("change", sync);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(paint);
    if (ro && boxRef.current) ro.observe(boxRef.current);
    return () => {
      mq?.removeEventListener("change", sync);
      ro?.disconnect();
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape" || sim.current.ph !== "fly") return;
    e.preventDefault();
    grab();
  };

  const air = phase === "fly" || phase === "catch" || phase === "back";
  const shown = Math.min(left, secs);
  const on = (v: boolean) => cx(`${P}-label`, v && `${P}-is-on`);

  return (
    <div className={P} onKeyDown={onKey}>
      <div ref={boxRef} className={`${P}-box`}>
        <button type="button" className={`${P}-track`} onClick={press}
          aria-label={phase === "done" ? "Send again" : air ? `Undo, ${shown} seconds` : "Send"}>
          <span className={on(phase === "idle")} aria-hidden="true">Send</span>
          <span className={on(air)} aria-hidden="true">
            Undo
            <span className={`${P}-count`}>
              <span className={`${P}-digits`} style={{ transform: `translateY(${(-((secs - shown) * 100) / secs).toFixed(3)}%)` }}>
                {Array.from({ length: secs }, (_, i) => <span key={i} className={`${P}-digit`}>{secs - i}</span>)}
              </span>
            </span>
          </span>
          <span className={on(phase === "done")} aria-hidden="true">Sent</span>
          <span className={cx(`${P}-seat`, phase === "done" && `${P}-is-hit`)} aria-hidden="true" />
        </button>
        <span ref={ballRef} className={`${P}-ball`} onClick={press} aria-hidden="true">
          <span key={pops} className={cx(`${P}-body`, pops > 0 && `${P}-is-pop`, air && `${P}-is-air`,
            (phase === "catch" || phase === "back") && `${P}-is-caught`, phase === "done" && `${P}-is-landed`)}>
            <span className={`${P}-violet`} />
            <span className={`${P}-aurora`} />
            <svg ref={glyphRef} className={`${P}-glyph`} viewBox="0 0 24 24">
              <path className={`${P}-arrow`} d="M5.5 12h12.5M12.5 6.5 18 12l-5.5 5.5" />
              <path className={`${P}-check`} d="M6 12.5l4.2 4.2L18 8" />
            </svg>
          </span>
        </span>
      </div>
      <p className={`${P}-sr`} aria-live="polite">{msg}</p>
    </div>
  );
}
