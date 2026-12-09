// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import "./VoiceIris.css";
import "../../tokens.css";

type State = "idle" | "listening" | "thinking" | "responding";

const N = 32, R_OUT = 100, L = 52, W = 15, SK = 10, STAGGER = 25;
const LABEL: Record<State, string> = { idle: "", listening: "Listening", thinking: "Thinking", responding: "Answer ready" };
/* per state: s = blade length factor (1.9 closes the hole to a point), tw = twist */
const POSE: Record<State, { s: number; tw: number }> = {
  idle: { s: 0.62, tw: 0 }, listening: { s: 0.82, tw: -4 }, thinking: { s: 1.9, tw: 3 }, responding: { s: 0.77, tw: -8 },
};
const y0 = -R_OUT + L, y1 = -R_OUT, hw = W / 2;
const BODY = `M${-hw},${y0} L${hw},${y0} L${hw + SK},${y1 + 3} Q${SK},${y1 - 3} ${-hw + SK},${y1 + 3}Z`;
const CREST = `M${hw * 0.1},${y0} L${hw},${y0} L${hw + SK},${y1 + 3} Q${SK + hw * 0.6},${y1 - 1} ${hw * 0.1 + SK},${y1 + 1}Z`;
const VALLEY = `M${-hw},${y0} L${-hw + SK},${y1 + 3}`;
const finTransform = (s: number, tw: number) => `translate(0 ${-R_OUT}) rotate(${tw.toFixed(2)}) scale(1 ${s.toFixed(3)}) translate(0 ${R_OUT})`;
const IDLE_T = finTransform(POSE.idle.s, 0);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/* aurora around the ring: lightest at the top, indigo at the bottom, as three stacked token layers */
const AURORA = Array.from({ length: N }, (_, i) => {
  const t = (0.25 + 0.75 * (1 - Math.abs((2 * i) / N - 1))) * 3;
  return [clamp(t), clamp(t - 1), clamp(t - 2)].map((v) => v.toFixed(2));
});

function simVoice(t: number) {
  const syl = Math.max(0, Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3 + 1) * 0.4 + 0.25);
  return Math.min(1, syl * (0.55 + 0.45 * Math.sin(t * 1.7)) * (t < 3.2 ? 1 : 0));
}

export interface VoiceIrisProps {
  /** Size of the iris button. */
  size?: "large" | "medium" | "inline";
  /** Increment to start or stop listening. */
  talk?: number;
  /** Increment to cancel and return to ready. */
  cancel?: number;
}

export function VoiceIris({ size = "large", talk = 0, cancel = 0 }: VoiceIrisProps) {
  const [state, setStateRaw] = useState<State>("idle");
  const ringRef = useRef<SVGGElement>(null);
  const finRefs = useRef<(SVGGElement | null)[]>([]);
  const pulseRefs = useRef<(SVGPathElement | null)[]>([]);

  const S = useRef({
    state: "idle" as State, since: 0, reduce: false, hold: false, raf: 0, last: 0, spin: 0,
    hist: new Float32Array(256), hi: 0, lastSample: 0, timer: 0,
    fins: Array.from({ length: N }, () => ({ s: POSE.idle.s, tw: 0, vs: 0, vt: 0, lean: 0, from: { ...POSE.idle }, at: 0, kick: false })),
  });

  const set = (st: State) => {
    const s = S.current;
    if (st === s.state) return;
    s.state = st;
    s.since = performance.now();
    /* each blade holds where it is until its turn, then starts with a small counter-move */
    s.fins.forEach((f, i) => { f.from = { s: f.s, tw: f.tw }; f.at = s.since + (s.reduce ? 0 : i * STAGGER); f.kick = !s.reduce; });
    setStateRaw(st);
    window.clearTimeout(s.timer);
    if (st === "thinking") s.timer = window.setTimeout(() => set("responding"), s.reduce ? 900 : 2100);
    wake();
  };

  const tick = (now: number) => {
    const s = S.current, dt = Math.min(0.034, (now - s.last) / 1000);
    s.last = now;
    const t = (now - s.since) / 1000, st = s.state;
    while (now - s.lastSample > 20) {
      s.lastSample += 20;
      if (now - s.lastSample > 200) s.lastSample = now;
      let v = 0;
      if (s.reduce) v = 0;
      else if (st === "listening") v = simVoice(t);
      else if (st === "responding") v = Math.max(0, Math.sin(t * 9) * 0.5 + Math.sin(t * 15.7) * 0.35) * (t > 0.8 && t < 2.6 ? 1 : 0);
      s.hist[(s.hi = (s.hi + 1) % 256)] = v;
    }
    if (st === "listening" && t > 3.6 && !s.hold) set("thinking");
    if (st === "responding" && t > 3.2) set("idle");

    const home = Math.round(s.spin / 360) * 360;
    if (s.state === "thinking" && !s.reduce) s.spin += dt * 50;
    else s.spin += (home - s.spin) * Math.min(1, dt * 4);
    let moving = s.state !== "idle";
    if (Math.abs(Math.round(s.spin / 360) * 360 - s.spin) > 0.05) moving = true;
    else if (s.state !== "thinking") s.spin = 0;
    ringRef.current?.setAttribute("transform", `rotate(${s.spin.toFixed(2)})`);

    s.fins.forEach((f, i) => {
      const go = now >= f.at, target = go ? POSE[s.state] : f.from;
      if (s.reduce) { f.s = target.s; f.tw = target.tw; f.vs = f.vt = 0; }
      else {
        if (go && f.kick) {
          f.kick = false;
          f.vs -= Math.sign(target.s - f.s) * 1.5;
          f.vt -= Math.sign(target.tw - f.tw) * 30;
        }
        const opening = target.s < f.s, k = opening ? 320 : 120, c = opening ? 16 : 22;
        f.vs += (k * (target.s - f.s) - c * f.vs) * dt; f.s += f.vs * dt;
        f.vt += (k * (target.tw - f.tw) - c * f.vt) * dt; f.tw += f.vt * dt;
        if (!go || Math.abs(f.vs) > 0.002 || Math.abs(target.s - f.s) > 0.002 || Math.abs(f.vt) > 0.05 || Math.abs(target.tw - f.tw) > 0.05) moving = true;
        else { f.s = target.s; f.tw = target.tw; f.vs = f.vt = 0; }
      }
      const v = s.hist[(s.hi - i * 2 + 2560) % 256];
      const lean = s.state === "listening" ? v * 30 : 0;
      f.lean += (lean - f.lean) * (s.reduce ? 1 : Math.min(1, dt * 14));
      if (Math.abs(f.lean - lean) > 0.05) moving = true; else f.lean = lean;
      pulseRefs.current[i]?.setAttribute("opacity", s.state === "responding" ? (v * 0.9).toFixed(2) : "0");
      finRefs.current[i]?.setAttribute("transform", finTransform(f.s, f.tw + f.lean));
    });
    s.raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    const s = S.current;
    if (!s.raf) { s.last = performance.now(); s.lastSample = s.last; s.raf = requestAnimationFrame(tick); }
  };

  useEffect(() => {
    const s = S.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => { cancelAnimationFrame(s.raf); s.raf = 0; window.clearTimeout(s.timer); };
  }, []);

  const toggle = () => {
    const st = S.current.state;
    if (st === "listening") set("thinking");
    else if (st !== "thinking") set("listening");
  };
  const seen = useRef({ talk, cancel });
  useEffect(() => {
    const p = seen.current;
    if (talk !== p.talk) toggle();
    else if (cancel !== p.cancel) set("idle");
    seen.current = { talk, cancel };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [talk, cancel]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const s = S.current;
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat && s.state !== "listening") { s.hold = true; set("listening"); }
    } else if (e.key === "Enter") { e.preventDefault(); toggle(); }
    else if (e.key === "Escape") set("idle");
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    const s = S.current;
    if (e.key === " " && s.hold) { s.hold = false; if (s.state === "listening") set("thinking"); }
  };
  const onClick = (e: MouseEvent) => { if (e.detail !== 0) toggle(); };

  const p = "maito-voice-iris-";
  return (
    <div className={`${p}root ${p}${size}`} data-state={state}>
      <button
        className={`${p}iris`}
        type="button"
        aria-pressed={state === "listening"}
        aria-label="Talk to assistant"
        onClick={onClick}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
      >
        <svg className={`${p}svg`} viewBox="-110 -110 220 220" aria-hidden="true">
          <g ref={ringRef} transform="rotate(0.00)">
            {AURORA.map((a, i) => (
              <g key={i} transform={`rotate(${(i * 360) / N})`}>
                <g ref={(el) => { finRefs.current[i] = el; }} transform={IDLE_T}>
                  <path d={BODY} className={`${p}blade`} />
                  <path d={CREST} className={`${p}crest`} />
                  <g className={`${p}aurora`}>
                    <path d={BODY} className={`${p}haze`} opacity={a[0]} />
                    <path d={BODY} className={`${p}orchid`} opacity={a[1]} />
                    <path d={BODY} className={`${p}indigo`} opacity={a[2]} />
                    <path d={CREST} className={`${p}sheen`} />
                  </g>
                  <path ref={(el) => { pulseRefs.current[i] = el; }} d={CREST} className={`${p}pulse`} opacity={0} />
                  <path d={VALLEY} className={`${p}valley`} />
                </g>
              </g>
            ))}
          </g>
        </svg>
      </button>
      <p className={`${p}sr`} aria-live="polite">{LABEL[state]}</p>
    </div>
  );
}
