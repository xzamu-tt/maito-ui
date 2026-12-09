// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import "./MoneyFigure.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-money-figure",
  sr: "maito-money-figure-sr",
  figure: "maito-money-figure-figure",
  fig: "maito-money-figure-fig",
  d: "maito-money-figure-d",
  strip: "maito-money-figure-strip",
  sep: "maito-money-figure-sep",
  small: "maito-money-figure-small",
  cur: "maito-money-figure-cur",
  pre: "maito-money-figure-pre",
  post: "maito-money-figure-post",
  aurora: "maito-money-figure-aurora",
  on: "maito-money-figure-on",
};

export type MoneyFigureCurrency = "EUR" | "MXN" | "JPY";

export interface MoneyFigureProps {
  /** Currency of the balance. Each currency keeps its own balance. */
  currency?: MoneyFigureCurrency;
  /** Add one to this number to raise the balance by the next sample amount. */
  deposit?: number;
  /** Add one to this number to lower the balance by the next sample amount. */
  withdraw?: number;
  className?: string;
}

const STAGGER = 30;
const GLOW_MS = 620;
const STEPS = [204.6, 38.17, 60.05, 9.4];
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* sample balances; `locale` only sets number layout (symbol first or last), `spoken` is used for words */
const DATA: Record<MoneyFigureCurrency, { locale: string; spoken: string; value: number; unit: number }> = {
  EUR: { locale: "de-DE", spoken: "en-IE", value: 12480.5032, unit: 1 },
  MXN: { locale: "en-MX", spoken: "en-MX", value: 238914.3719, unit: 20 },
  JPY: { locale: "en-US", spoken: "en-US", value: 2071355.42, unit: 160 },
};
const CODES = Object.keys(DATA) as MoneyFigureCurrency[];

type Fmt = { show: Intl.NumberFormat; spoken: Intl.NumberFormat };
const FMT = Object.fromEntries(CODES.map(code => {
  const d = DATA[code];
  const base = { style: "currency" as const, currency: code, useGrouping: true };
  return [code, {
    show: new Intl.NumberFormat(d.locale, base),
    spoken: new Intl.NumberFormat(d.spoken, { ...base, currencyDisplay: "name" }),
  } satisfies Fmt];
})) as Record<MoneyFigureCurrency, Fmt>;

/* ── state ── */
type State = { cur: MoneyFigureCurrency; n: number; dir: number; acc: Record<MoneyFigureCurrency, number> };
type Action = { type: "step"; dir: number } | { type: "currency"; code: MoneyFigureCurrency };

const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

function reduce(st: State, a: Action): State {
  if (a.type === "currency") return a.code === st.cur ? st : { ...st, cur: a.code, dir: 0 };
  /* a press (dir 0) walks the samples: up, up, down, up */
  const dir = a.dir || (st.n % 4 === 2 ? -1 : 1);
  const now = st.acc[st.cur];
  const value = Math.max(0, round4(now + dir * STEPS[st.n % STEPS.length] * DATA[st.cur].unit));
  if (value === now) return st;
  return { ...st, n: st.n + 1, dir: Math.sign(value - now), acc: { ...st.acc, [st.cur]: value } };
}

const init = (cur: MoneyFigureCurrency): State => ({
  cur, n: 0, dir: 0,
  acc: Object.fromEntries(CODES.map(c => [c, DATA[c].value])) as Record<MoneyFigureCurrency, number>,
});

/* ── format -> tokens ── */
type Token = { key: string; kind: "digit" | "sep" | "cur"; v?: number; text?: string; small?: boolean; pre?: boolean };

function tokenize(code: MoneyFigureCurrency, value: number): Token[] {
  const parts = FMT[code].show.formatToParts(value);
  const idxOf = (type: string) => parts.findIndex(p => p.type === type);
  const symbolFirst = idxOf("currency") < idxOf("integer");
  let place = parts.reduce((n, p) => n + (p.type === "integer" ? p.value.length : 0), 0);
  let groups = parts.filter(p => p.type === "group").length;
  let frac = 0;
  const tokens: Token[] = [];
  for (const p of parts) {
    if (p.type === "integer") for (const ch of p.value) tokens.push({ key: "i" + --place, kind: "digit", v: +ch });
    else if (p.type === "group") tokens.push({ key: "g" + --groups, kind: "sep", text: p.value });
    else if (p.type === "decimal") tokens.push({ key: "dec", kind: "sep", text: p.value, small: true });
    else if (p.type === "fraction") for (const ch of p.value) tokens.push({ key: "f" + frac++, kind: "digit", v: +ch, small: true });
    else if (p.type === "currency") tokens.push({ key: "cur", kind: "cur", text: p.value, pre: symbolFirst });
    else if (p.type === "minusSign") tokens.push({ key: "sign", kind: "sep", text: "−" });
  }
  return tokens;
}

/* ── odometer: an imperative island, so a digit can keep rolling while its neighbors change ── */
type Node_ = { el: HTMLElement; strip?: HTMLElement; text: string | null; v: number | null; idx: number; fresh: boolean };
const VAR = "--mf-d";

class Odometer {
  nodes = new Map<string, Node_>();
  owner = new WeakMap<HTMLElement, Node_>();
  constructor(public root: HTMLElement) { root.addEventListener("transitionend", this.onEnd); }
  destroy() { this.root.removeEventListener("transitionend", this.onEnd); this.reset(); }

  /* at rest, fold the second lap (10-19) back onto the first: same digit, same pixels */
  onEnd = (e: TransitionEvent) => {
    if (e.propertyName !== "transform") return;
    const n = this.owner.get(e.target as HTMLElement);
    if (n && n.idx >= 10) { this.jump(n, n.idx - 10); void n.strip!.offsetWidth; n.strip!.style.transition = ""; }
  };

  reset() { this.root.textContent = ""; this.nodes.clear(); }

  jump(n: Node_, idx: number) {
    n.strip!.style.transition = "none";
    n.strip!.style.setProperty(VAR, String(idx));
    n.idx = idx;
  }

  /* where the strip is right now, in digits, so a new roll continues from there */
  pos(n: Node_) {
    const h = parseFloat(getComputedStyle(n.el).height);
    const tf = getComputedStyle(n.strip!).transform;
    if (!h || !tf || tf === "none") return n.idx;
    const cur = -new DOMMatrixReadOnly(tf).m42 / h - 1;
    return ((cur % 10) + 10) % 10;
  }

  make(t: Token): Node_ {
    const n: Node_ = { el: document.createElement("div"), text: null, v: null, idx: 0, fresh: true };
    if (t.kind === "digit") {
      n.el.className = cx(s.d, t.small && s.small);
      n.strip = document.createElement("div");
      n.strip.className = s.strip;
      /* two laps plus one spare digit at each end for the dip and the overshoot */
      for (let i = 0; i < 22; i++) { const sp = document.createElement("span"); sp.textContent = String((i + 9) % 10); n.strip.append(sp); }
      n.el.append(n.strip);
      this.owner.set(n.strip, n);
    } else {
      n.el = document.createElement("span");
      n.el.className = t.kind === "cur" ? cx(s.cur, t.pre ? s.pre : s.post) : cx(s.sep, t.small && s.small);
    }
    return n;
  }

  update(tokens: Token[], dir: number) {
    const keys = new Set(tokens.map(t => t.key));
    for (const [k, n] of this.nodes) if (!keys.has(k)) { n.el.remove(); this.nodes.delete(k); }

    const changed: [Node_, number][] = [];
    tokens.forEach((t, i) => {
      let n = this.nodes.get(t.key);
      if (!n) { n = this.make(t); this.nodes.set(t.key, n); }
      if (t.kind === "digit") { if (n.fresh || n.v !== t.v) changed.push([n, t.v!]); }
      else if (n.text !== t.text) { n.el.textContent = t.text!; n.text = t.text!; }
      const at = this.root.children[i];
      if (at !== n.el) this.root.insertBefore(n.el, at || null);
    });

    const moves: { n: Node_; to: number; delay: number }[] = [];
    changed.forEach(([n, v], i) => {
      const delay = (changed.length - 1 - i) * STAGGER;
      let to = v;
      if (n.fresh) { n.fresh = false; this.jump(n, 0); }
      else {
        let cur = this.pos(n);
        if (dir > 0) { if (v < cur - 0.01) to = v + 10; }
        else if (v > cur + 0.01) cur += 10;
        this.jump(n, cur);
      }
      n.v = v;
      moves.push({ n, to, delay });
    });

    void this.root.offsetWidth;
    for (const { n, to, delay } of moves) {
      n.strip!.style.transition = "";
      n.strip!.style.transitionDelay = delay + "ms";
      n.strip!.style.setProperty(VAR, String(to));
      n.idx = to;
    }
  }
}

export function MoneyFigure({ currency = "EUR", deposit = 0, withdraw = 0, className }: MoneyFigureProps) {
  const [st, dispatch] = useReducer(reduce, undefined, () => init(currency));
  const [live, setLive] = useState("");

  const figRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const odo = useRef<Odometer | null>(null);
  const prev = useRef<State | null>(null);
  const glowTimer = useRef(0);
  const seen = useRef({ deposit, withdraw });

  const value = st.acc[st.cur];
  const label = FMT[st.cur].spoken.format(value);
  const tokens = useMemo(() => tokenize(st.cur, value), [st.cur, value]);

  /* props drive the state */
  useEffect(() => { dispatch({ type: "currency", code: currency }); }, [currency]);
  useEffect(() => {
    if (deposit === seen.current.deposit) return;
    seen.current.deposit = deposit;
    dispatch({ type: "step", dir: 1 });
  }, [deposit]);
  useEffect(() => {
    if (withdraw === seen.current.withdraw) return;
    seen.current.withdraw = withdraw;
    dispatch({ type: "step", dir: -1 });
  }, [withdraw]);

  useLayoutEffect(() => {
    odo.current = new Odometer(figRef.current!);
    prev.current = null;
    return () => {
      odo.current?.destroy();
      odo.current = null;
      clearTimeout(glowTimer.current);
    };
  }, []);

  useEffect(() => {
    const o = odo.current;
    if (!o) return;
    const p = prev.current;
    prev.current = st;
    const currencyChanged = !p || p.cur !== st.cur;
    if (currencyChanged) o.reset();
    else if (p.acc[p.cur] === value) return;
    o.update(tokens, st.dir);
    if (currencyChanged) return;

    /* aurora on the digits while they roll, then a slow fade back to ink */
    const glow = glowRef.current!;
    glow.classList.add(s.on);
    clearTimeout(glowTimer.current);
    glowTimer.current = window.setTimeout(() => glow.classList.remove(s.on), GLOW_MS);
    setLive(label);
  }, [st]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={cx(s.root, className)}>
      <button type="button" className={s.figure} aria-label={label} onClick={() => dispatch({ type: "step", dir: 0 })}>
        <div ref={figRef} className={s.fig} aria-hidden="true" />
        <span ref={glowRef} className={s.aurora} aria-hidden="true" />
      </button>
      <p className={s.sr} aria-live="polite">{live}</p>
    </div>
  );
}

export default MoneyFigure;
