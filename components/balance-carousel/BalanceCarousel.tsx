// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import "./BalanceCarousel.css";
import "../../tokens.css";

const P = "maito-balance-carousel-";
const STEP = 12;
const K = 170;
const C = 20;

/* simulated data, balances in minor units */
export type BalanceAccount = { name: string; currency: string; balance: number };

export const DEFAULT_ACCOUNTS: BalanceAccount[] = [
  { name: "Main", currency: "EUR", balance: 1248050 },
  { name: "Savings", currency: "EUR", balance: 421000 },
  { name: "Travel", currency: "USD", balance: 193624 },
  { name: "Freelance", currency: "GBP", balance: 86075 },
];

type Token = { cls: string; digit?: number; text?: string };
const faces = (accounts: BalanceAccount[]) => accounts.map((a) => {
  const ps = new Intl.NumberFormat("en-US", { style: "currency", currency: a.currency, currencyDisplay: "narrowSymbol" }).formatToParts(a.balance / 100);
  const tokens: Token[] = ps.flatMap(({ type, value }): Token[] => {
    const zone = type === "decimal" || type === "fraction" ? " " + P + "small" : "";
    if (type === "integer" || type === "fraction") return [...value].map((ch) => ({ cls: P + "slot " + P + "digit" + zone, digit: +ch }));
    return [{ cls: `${P}slot ${P}${type}${zone}`, text: value }];
  });
  return { ...a, tokens, text: ps.map((p) => p.value).join("") };
});

export interface BalanceCarouselProps {
  /** Index of the account shown, starting at 0. */
  page?: number;
  /** Accounts to show; balances are in minor units (cents). */
  accounts?: BalanceAccount[];
}

export function BalanceCarousel({ page: pageProp = 0, accounts = DEFAULT_ACCOUNTS }: BalanceCarouselProps) {
  const FACES = useMemo(() => faces(accounts), [accounts]);
  const N = FACES.length;
  const clamp = (n: number) => Math.max(0, Math.min(N - 1, n));
  const first = useRef(clamp(Math.round(pageProp))).current;
  const [page, setPage] = useState(first);
  const [live, setLive] = useState("");

  const track = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const m = useRef({ p: first, v: 0, target: first, shown: first, raf: 0, last: 0 });
  const dragRef = useRef<{ id: number; x0: number; y0: number; p0: number; t: number; on: boolean } | null>(null);
  const swallow = useRef(false);
  const liveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { cancelAnimationFrame(m.current.raf); clearTimeout(liveTimer.current); }, []);

  const apply = () => {
    const s = m.current;
    if (track.current) track.current.style.transform = `translateX(${-s.p * 100}%)`;
    if (pill.current) pill.current.style.transform = `translateX(${s.p * STEP}px) scaleX(${1 + Math.min(0.6, Math.abs(s.v) * 0.1)})`;
    const near = clamp(Math.round(s.p));
    if (near !== s.shown) { s.shown = near; setPage(near); }
  };
  const tick = (now: number) => {
    const s = m.current;
    const dt = Math.min(0.032, (now - s.last) / 1000);
    s.last = now;
    s.v += (-K * (s.p - s.target) - C * s.v) * dt;
    s.p += s.v * dt;
    if (Math.abs(s.p - s.target) < 0.001 && Math.abs(s.v) < 0.02) {
      s.p = s.target; s.v = 0; s.raf = 0;
      apply();
      return;
    }
    apply();
    s.raf = requestAnimationFrame(tick);
  };
  const run = () => {
    const s = m.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(s.raf);
      s.raf = 0; s.p = s.target; s.v = 0;
      apply();
      return;
    }
    if (!s.raf) { s.last = performance.now(); s.raf = requestAnimationFrame(tick); }
  };
  const announce = (i: number) => {
    clearTimeout(liveTimer.current);
    const a = FACES[i];
    liveTimer.current = setTimeout(() => setLive(`${a.name} ${a.currency}, ${a.text}, ${i + 1} of ${N}`), 350);
  };
  /* step: anticipation kick from rest, bump at the limits */
  const goTo = (next: number) => {
    const s = m.current;
    const tgt = clamp(next);
    const dir = Math.sign(next - s.target);
    if (!dir) return;
    if (tgt === s.target) s.v += dir * 1.6;
    else {
      if (!s.raf) s.v = -dir * 1.4;
      s.target = tgt;
      announce(tgt);
    }
    run();
  };

  const seen = useRef(pageProp);
  useEffect(() => {
    if (seen.current === pageProp) return;
    seen.current = pageProp;
    goTo(clamp(Math.round(pageProp)));
  }, [pageProp]);

  const onKey = (e: KeyboardEvent) => {
    const t = m.current.target;
    const next = ({ ArrowRight: t + 1, ArrowLeft: t - 1, Home: 0, End: N - 1 } as Record<string, number>)[e.key];
    if (next === undefined) return;
    e.preventDefault();
    goTo(next);
  };

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button === 0) dragRef.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: 0, t: 0, on: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const s = m.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { dragRef.current = null; return; }
      if (Math.abs(dx) < 8) return;
      d.on = true;
      d.x0 = e.clientX; d.p0 = s.p; d.t = e.timeStamp;
      cancelAnimationFrame(s.raf);
      s.raf = 0; s.v = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const w = clip.current?.offsetWidth || 1;
    let p = d.p0 - dx / w;
    if (p < 0) p *= 0.3;
    else if (p > N - 1) p = N - 1 + (p - (N - 1)) * 0.3;
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    s.v = s.v * 0.4 + ((p - s.p) / dt) * 0.6;
    s.p = p; d.t = e.timeStamp;
    apply();
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const s = m.current;
    if (!d || e.pointerId !== d.id) return;
    dragRef.current = null;
    if (!d.on) return;
    swallow.current = true;
    setTimeout(() => { swallow.current = false; });
    if (e.timeStamp - d.t > 80) s.v = 0;
    s.v = Math.max(-8, Math.min(8, s.v));
    const from = clamp(Math.round(d.p0));
    const tgt = clamp(Math.max(from - 1, Math.min(from + 1, Math.round(s.p + s.v * 0.18))));
    if (tgt !== s.target) announce(tgt);
    s.target = tgt;
    run();
  };
  /* one-tap alternative to the swipe: left half goes back, right half goes on */
  const onTap = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    goTo(m.current.target + (e.clientX < r.left + r.width / 2 ? -1 : 1));
  };
  const onClickCapture = (e: MouseEvent) => { if (swallow.current) { e.preventDefault(); e.stopPropagation(); } };

  return (
    <div className={P + "root"}>
      <div
        className={P + "card"}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="Accounts"
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onClick={onTap}
      >
        <div className={P + "clip"} ref={clip}>
          <div className={P + "track"} ref={track} style={{ transform: `translateX(${-first * 100}%)` }}>
            {FACES.map((a, i) => {
              let n = 0;
              return (
                <div key={a.name} className={P + "face"} aria-hidden={i !== page}>
                  <p className={P + "label"}>{a.name} · {a.currency}</p>
                  <p className={P + "amount"}>
                    <span className={P + "sr"}>{a.text}</span>
                    <span className={P + "digits"} aria-hidden="true">
                      {a.tokens.map((t, k) => (
                        <span key={k} className={t.cls}>
                          {t.text !== undefined ? t.text : (
                            <span
                              className={P + "col"}
                              style={{ transform: `translateY(${i === page ? -(t.digit ?? 0) : 0}em)`, transitionDelay: i === page ? `${n++ * 30}ms` : "0ms" }}
                            >{"0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0"}</span>
                          )}
                        </span>
                      ))}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
        <div className={P + "pager"} aria-hidden="true" style={{ width: (N - 1) * STEP + 4 }}>
          {FACES.map((a, i) => (
            <i key={a.name} className={P + "dot"} style={{ transform: `translateX(${i * STEP}px)` }} onClick={(e) => { e.stopPropagation(); goTo(i); }} />
          ))}
          <b className={P + "pill"} ref={pill} style={{ transform: `translateX(${first * STEP}px)` }} />
        </div>
        <p className={P + "sr"} aria-live="polite">{live}</p>
      </div>
    </div>
  );
}
