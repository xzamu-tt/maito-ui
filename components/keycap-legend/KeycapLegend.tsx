// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./KeycapLegend.css";
import "../../tokens.css";

const P = "maito-keycap-legend";

/**
 * A key token: "mod" (Command on Apple, Ctrl elsewhere), "shift", "alt", "ctrl", "enter", "esc",
 * "tab", "space", "up", "down", "left", "right", or a single character such as "k" or "/".
 */
export type KeyToken = string;
/** Keys held together, and the action they stand for (read to screen readers). */
export type Shortcut = { keys: KeyToken[]; action: string };

export type KeycapLegendProps = {
  /** The shortcuts to choose from. Defaults to four common ones. */
  shortcuts?: Shortcut[];
  /** Which shortcut is shown, counting from 0. */
  index?: number;
  /** Listen to the real keyboard. It never blocks the shortcut itself. */
  listen?: boolean;
  /** Add 1 to press the shortcut on its own. */
  play?: number;
  /** Called when the shortcut is typed, clicked or played. */
  onTrigger?: (shortcut: Shortcut, index: number) => void;
  className?: string;
};

export const DEFAULT_SHORTCUTS: Shortcut[] = [
  { keys: ["mod", "k"], action: "Search" },
  { keys: ["mod", "z"], action: "Undo" },
  { keys: ["mod", "shift", "z"], action: "Redo" },
  { keys: ["shift", "enter"], action: "Send" },
];

const MODIFIERS = new Set(["mod", "shift", "alt", "ctrl"]);
const STAGGER_MS = 45;
const isApple = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

function glyph(t: KeyToken, apple: boolean) {
  const map: Record<string, string> = {
    mod: apple ? "⌘" : "Ctrl",
    shift: "⇧",
    alt: apple ? "⌥" : "Alt",
    ctrl: apple ? "⌃" : "Ctrl",
    enter: "↵",
    esc: "esc",
    tab: "⇥",
    space: "",
    up: "↑",
    down: "↓",
    left: "←",
    right: "→",
  };
  return map[t] ?? t.toUpperCase();
}

function spoken(t: KeyToken, apple: boolean) {
  const map: Record<string, string> = {
    mod: apple ? "Command" : "Control",
    shift: "Shift",
    alt: apple ? "Option" : "Alt",
    ctrl: "Control",
    enter: "Enter",
    esc: "Escape",
    tab: "Tab",
    space: "Space",
    up: "Up",
    down: "Down",
    left: "Left",
    right: "Right",
  };
  return map[t] ?? t.toUpperCase();
}

/** Turn a keyboard event into the tokens it can stand for. */
function tokensOf(e: KeyboardEvent, apple: boolean): KeyToken[] {
  const named: Record<string, KeyToken> = {
    Shift: "shift",
    Alt: "alt",
    Enter: "enter",
    Escape: "esc",
    Tab: "tab",
    " ": "space",
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };
  if (e.key === "Meta") return apple ? ["mod"] : [];
  if (e.key === "Control") return apple ? ["ctrl"] : ["mod", "ctrl"];
  if (named[e.key]) return [named[e.key]];
  if (/^Key[A-Z]$/.test(e.code)) return [e.code.slice(3).toLowerCase()];
  if (/^Digit\d$/.test(e.code)) return [e.code.slice(5)];
  return [e.key.toLowerCase()];
}

export function KeycapLegend({
  shortcuts = DEFAULT_SHORTCUTS,
  index = 0,
  listen = true,
  play = 0,
  onTrigger,
  className,
}: KeycapLegendProps) {
  const [apple, setApple] = useState(false);
  const [held, setHeld] = useState<Set<KeyToken>>(() => new Set());
  const [lit, setLit] = useState(false);
  const [said, setSaid] = useState("");
  const pressTimers = useRef<number[]>([]);
  const litTimer = useRef(0);

  const current = Math.min(Math.max(0, Math.round(index)), shortcuts.length - 1);
  const sc: Shortcut = shortcuts[current] ?? DEFAULT_SHORTCUTS[0];
  const latest = useRef({ sc, current, onTrigger });
  latest.current = { sc, current, onTrigger };

  useEffect(() => setApple(isApple()), []);
  useEffect(
    () => () => {
      pressTimers.current.forEach(clearTimeout);
      clearTimeout(litTimer.current);
    },
    [],
  );

  const fire = () => {
    const now = latest.current;
    setLit(true);
    setSaid(`${now.sc.action} done`);
    now.onTrigger?.(now.sc, now.current);
    clearTimeout(litTimer.current);
    litTimer.current = window.setTimeout(() => setLit(false), 900);
  };

  /* Presses the keys one by one, fires, then lets go. A new press replaces a running one. */
  const press = () => {
    pressTimers.current.forEach(clearTimeout);
    const keys = latest.current.sc.keys;
    const end = (keys.length - 1) * STAGGER_MS + 120;
    pressTimers.current = [
      ...keys.map((k, j) => window.setTimeout(() => setHeld((h) => new Set(h).add(k)), j * STAGGER_MS)),
      window.setTimeout(fire, end),
      window.setTimeout(() => setHeld(new Set()), end + 200),
    ];
  };

  /* Play. Skips the first run. */
  const lastPlay = useRef(play);
  useEffect(() => {
    if (play === lastPlay.current) return;
    lastPlay.current = play;
    press();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  useEffect(() => {
    if (!listen) return;
    const ap = isApple();
    const down = (e: KeyboardEvent) => {
      const toks = tokensOf(e, ap);
      setHeld((h) => {
        const n = new Set(h);
        toks.forEach((t) => n.add(t));
        return n;
      });
      if (e.repeat) return;
      const main = toks.find((t) => !MODIFIERS.has(t));
      if (!main) return;
      const mods = new Set<KeyToken>();
      if (e.metaKey && ap) mods.add("mod");
      if (e.ctrlKey) mods.add(ap ? "ctrl" : "mod");
      if (e.shiftKey) mods.add("shift");
      if (e.altKey) mods.add("alt");
      const keys = latest.current.sc.keys;
      const want = keys.filter((k) => MODIFIERS.has(k));
      if (want.length === mods.size && want.every((k) => mods.has(k)) && keys.includes(main)) fire();
    };
    const up = (e: KeyboardEvent) => {
      // with Command held, Apple keyboards never send keyup for the other keys
      if (e.key === "Meta") return setHeld(new Set());
      const toks = tokensOf(e, ap);
      setHeld((h) => {
        const n = new Set(h);
        toks.forEach((t) => n.delete(t));
        return n;
      });
    };
    const clear = () => setHeld(new Set());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listen]);

  // keys sink only while what is held could still become this shortcut
  const candidate = [...held].every((t) => sc.keys.includes(t));

  return (
    <span className={cx(P, className)}>
      <button
        type="button"
        className={cx(`${P}-keys`, lit && `${P}-lit`)}
        aria-label={sc.keys.map((k) => spoken(k, apple)).join(" ")}
        onClick={press}
      >
        {sc.keys.map((k, j) => {
          const g = glyph(k, apple);
          return (
            <kbd
              key={j}
              className={cx(`${P}-key`, g.length > 1 && `${P}-wide`, k === "space" && `${P}-space`, candidate && held.has(k) && `${P}-down`)}
              style={{ "--kl-i": j } as CSSProperties}
              aria-hidden="true"
            >
              <span className={`${P}-shadow`} />
              <span className={`${P}-skirt`} />
              <span className={`${P}-face`}>
                {g}
                <span className={`${P}-glow`}>
                  <span className={`${P}-aurora`} />
                  <span className={`${P}-sym`}>{g}</span>
                </span>
              </span>
            </kbd>
          );
        })}
      </button>
      <span className={`${P}-sr`} aria-live="polite">
        {said}
      </span>
    </span>
  );
}
