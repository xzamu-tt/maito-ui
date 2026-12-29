// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import "./EndpaperBalance.css";
import "../../tokens.css";

export type EndpaperBalanceProps = {
  /** The amount shown. Digits roll when it changes. */
  value?: number;
  /** Start with every digit covered. */
  defaultHidden?: boolean;
  locale?: string;
  onHiddenChange?: (hidden: boolean) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

const PEEK_HOLD = 350;
const REEL = "0123456789".split("");

export function EndpaperBalance({
  value = 48210.75,
  defaultHidden = true,
  locale = "en-US",
  onHiddenChange,
  ariaLabel = "Hide balance",
  className,
  style,
}: EndpaperBalanceProps) {
  const [hidden, setHidden] = useState(defaultHidden);
  const [peek, setPeek] = useState(false);
  const [settling, setSettling] = useState(false);
  const holdTimer = useRef(0);
  const swallowClick = useRef(false);

  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  const body = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(value));
  const prefix = `${value < 0 ? "−" : ""}$`;
  const chars = body.split("");

  const holdStart = () => {
    swallowClick.current = false;
    window.clearTimeout(holdTimer.current);
    if (!hidden) return;
    holdTimer.current = window.setTimeout(() => {
      swallowClick.current = true;
      setSettling(false);
      setPeek(true);
    }, PEEK_HOLD);
  };

  const holdEnd = () => {
    window.clearTimeout(holdTimer.current);
    if (!peek) return;
    setPeek(false);
    setSettling(true);
  };

  const onClick = () => {
    if (swallowClick.current) {
      swallowClick.current = false;
      return;
    }
    setSettling(false);
    setHidden(!hidden);
    onHiddenChange?.(!hidden);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === " " && !e.repeat) holdStart();
    if (e.key === "Escape") holdEnd();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === " ") holdEnd();
  };

  const status = hidden && !peek ? "Balance hidden" : `Balance ${(prefix + body).replace("−", "minus ")}`;
  let order = 0;

  return (
    <button
      type="button"
      className={["maito-endpaper-balance", className].filter(Boolean).join(" ")}
      style={style}
      data-hidden={hidden || undefined}
      data-peek={peek || undefined}
      data-settling={settling || undefined}
      aria-pressed={hidden}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onPointerDown={holdStart}
      onPointerUp={holdEnd}
      onPointerLeave={holdEnd}
      onPointerCancel={holdEnd}
      onBlur={holdEnd}
      onContextMenu={(e) => hidden && e.preventDefault()}
    >
      <span className="maito-endpaper-balance-number" aria-hidden="true">
        <span className="maito-endpaper-balance-glyph">{prefix}</span>
        {chars.map((c, i) => {
          const key = chars.length - i;
          if (!/\d/.test(c)) return <span key={key} className="maito-endpaper-balance-glyph">{c}</span>;
          return (
            <span
              key={key}
              className="maito-endpaper-balance-slot"
              style={{ "--eb-d": Number(c), "--eb-i": order++ } as CSSProperties}
            >
              <span className="maito-endpaper-balance-window">
                <span className="maito-endpaper-balance-reel">
                  {REEL.map((n) => <span key={n} className="maito-endpaper-balance-cell">{n}</span>)}
                </span>
              </span>
              <span className="maito-endpaper-balance-cover" />
            </span>
          );
        })}
      </span>
      {peek && <span className="maito-endpaper-balance-peek" aria-hidden="true">{prefix + body}</span>}
      <span className="maito-endpaper-balance-sr" aria-live="polite">{status}</span>
    </button>
  );
}

export default EndpaperBalance;
