// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./FingeringFilter.css";
import "../../tokens.css";

const p = "maito-fingering-filter";

export type FingeringFilterProps = {
  /** Change this number to release every key. */
  release?: number;
  /** Change this number to press every key. */
  pressAll?: number;
  /** One word beside the count. */
  unit?: string;
  /** Called with the result count after every change. */
  onChange?: (count: number) => void;
  className?: string;
};

/* simulated catalog, seeded so counts are stable */
type Product = { ship: boolean; stock: boolean; price: number; rating: number; sale: boolean };
const PRODUCTS: Product[] = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const list = Array.from({ length: 640 }, () => ({
    ship: rnd() < 0.52, stock: rnd() < 0.68, price: Math.round(Math.exp(3.4 + rnd() * 3.9)),
    rating: Math.round((2.6 + rnd() * 2.4) * 10) / 10, sale: rnd() < 0.24,
  }));
  /* sale items never ship free: one combination leaves nothing */
  list.forEach(x => { if (x.sale) x.ship = false; });
  return list;
})();

const KEYS: { id: string; label: string; test: (x: Product) => boolean }[] = [
  { id: "ship", label: "Free ship", test: x => x.ship },
  { id: "stock", label: "In stock", test: x => x.stock },
  { id: "price", label: "Under $500", test: x => x.price < 500 },
  { id: "rating", label: "Rated 4+", test: x => x.rating >= 4 },
  { id: "sale", label: "On sale", test: x => x.sale },
];
const countFor = (on: boolean[]) => PRODUCTS.filter(x => KEYS.every((k, i) => !on[i] || k.test(x))).length;
const START = [false, true, false, false, false];

export function FingeringFilter({
  release = 0,
  pressAll = 0,
  unit = "Products",
  onChange,
  className,
}: FingeringFilterProps) {
  const [on, setOn] = useState<boolean[]>(START);
  const [shown, setShown] = useState(() => countFor(START));
  const [pop, setPop] = useState(-1);
  const [bulk, setBulk] = useState(false);
  const [say, setSay] = useState("");
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useRef(false);
  const raf = useRef(0);
  const shownRef = useRef(shown);
  const onRef = useRef(on);
  const hold = useRef({ timer: 0, fired: false });

  useEffect(() => { reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);
  useEffect(() => () => { cancelAnimationFrame(raf.current); window.clearTimeout(hold.current.timer); }, []);

  /* the count rolls from wherever it is now, and the loop stops on arrival */
  const rollTo = (n: number) => {
    cancelAnimationFrame(raf.current);
    const from = shownRef.current, t0 = performance.now(), D = reduce.current ? 0 : 420;
    const step = (now: number) => {
      const t = D ? Math.min(1, (now - t0) / D) : 1, e = 1 - Math.pow(1 - t, 4);
      shownRef.current = Math.round(from + (n - from) * e);
      setShown(shownRef.current);
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const apply = (next: boolean[]) => {
    const was = countFor(onRef.current), n = countFor(next);
    onRef.current = next;
    setOn(next);
    if (n === was) return;
    rollTo(n);
    onChange?.(n);
    setSay(n ? `${n} ${unit.toLowerCase()}` : `No ${unit.toLowerCase()}`);
  };

  const firstRelease = useRef(true);
  useEffect(() => {
    if (firstRelease.current) { firstRelease.current = false; return; }
    setBulk(true); setPop(-1);
    apply(KEYS.map(() => false));
  }, [release]); // eslint-disable-line react-hooks/exhaustive-deps
  const firstAll = useRef(true);
  useEffect(() => {
    if (firstAll.current) { firstAll.current = false; return; }
    setBulk(true); setPop(-1);
    apply(KEYS.map(() => true));
  }, [pressAll]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (i: number, solo: boolean) => {
    const cur = onRef.current;
    const next = solo ? cur.map((_, j) => j === i) : cur.map((v, j) => (j === i ? !v : v));
    setBulk(false);
    setPop(next[i] ? i : -1);
    apply(next);
  };

  /* a thumb has no Shift: holding a key keeps only that one */
  const holdStart = (i: number) => {
    window.clearTimeout(hold.current.timer);
    hold.current.fired = false;
    hold.current.timer = window.setTimeout(() => { hold.current.fired = true; toggle(i, true); }, 450);
  };
  const holdEnd = () => window.clearTimeout(hold.current.timer);

  const onKey = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = KEYS.length;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); btns.current[(i + 1) % n]?.focus(); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); btns.current[(i - 1 + n) % n]?.focus(); }
  };

  return (
    <section className={[p, className].filter(Boolean).join(" ")} role="group" aria-label="Product filters">
      <div className={shown === 0 ? `${p}-count ${p}-zero` : `${p}-count`} aria-hidden="true">
        <span className={`${p}-num`}>{shown}</span>
        <span className={`${p}-unit`}>{unit}</span>
      </div>
      <div className={bulk ? `${p}-keys ${p}-bulk` : `${p}-keys`}>
        {KEYS.map((k, i) => (
          <button
            key={k.id}
            ref={el => { btns.current[i] = el; }}
            type="button"
            role="checkbox"
            aria-checked={on[i]}
            className={pop === i ? `${p}-key ${p}-pop` : `${p}-key`}
            style={{ "--ff-i": i } as CSSProperties}
            onClick={e => {
              if (hold.current.fired && e.detail) { hold.current.fired = false; return; }
              toggle(i, e.shiftKey);
            }}
            onPointerDown={e => { if (!e.button) holdStart(i); }}
            onPointerUp={holdEnd}
            onPointerCancel={holdEnd}
            onPointerLeave={holdEnd}
            onContextMenu={e => e.preventDefault()}
            onKeyDown={onKey(i)}
          >
            <span className={`${p}-cap`} aria-hidden="true">
              <span className={`${p}-fill`} />
              <span className={`${p}-ring`} onAnimationEnd={() => setPop(x => (x === i ? -1 : x))} />
            </span>
            <span className={`${p}-lab`}>{k.label}</span>
          </button>
        ))}
      </div>
      <p className={`${p}-sr`} aria-live="polite">{say}</p>
    </section>
  );
}
