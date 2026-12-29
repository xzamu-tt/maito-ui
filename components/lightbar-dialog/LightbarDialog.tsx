// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./LightbarDialog.css";
import "../../tokens.css";

/* class names, prefixed so the stylesheet can be global */
const s = {
  root: "maito-lightbar-dialog-root",
  trigger: "maito-lightbar-dialog-trigger",
  triggerBar: "maito-lightbar-dialog-trigger-bar",
  room: "maito-lightbar-dialog-room",
  dialog: "maito-lightbar-dialog-dialog",
  beam: "maito-lightbar-dialog-beam",
  aurora: "maito-lightbar-dialog-aurora",
  body: "maito-lightbar-dialog-body",
  inner: "maito-lightbar-dialog-inner",
  title: "maito-lightbar-dialog-title",
  content: "maito-lightbar-dialog-content",
  actions: "maito-lightbar-dialog-actions",
  primary: "maito-lightbar-dialog-primary",
  secondary: "maito-lightbar-dialog-secondary",
};

export type LightbarDialogProps = {
  /** Each time this number goes up the dialog opens. */
  openDialog?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Text on the trigger button. */
  label?: string;
  title?: string;
  /** Dialog content, between the title and the actions. */
  children?: ReactNode;
  primaryLabel?: string;
  secondaryLabel?: string;
  /** Called when the primary action is pressed, right before the dialog closes. */
  onPrimary?: () => void;
  className?: string;
  style?: CSSProperties;
};

const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';
/* opening: a little under-damped, so the sheet lands past its size and settles; closing: no bounce */
const OPEN_SPRING = { k: 140, c: 19 };
const CLOSE_SPRING = { k: 260, c: 32 };
/* the bar first pulls back inside the button, then leaves */
const KICK = -2.2;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function LightbarDialog({
  openDialog = 0,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label = "Publish",
  title = "Publish changes?",
  children,
  primaryLabel = "Publish",
  secondaryLabel = "Cancel",
  onPrimary,
  className,
  style,
}: LightbarDialogProps) {
  const [want, setWant] = useState(openProp ?? defaultOpen);
  const [mounted, setMounted] = useState(want);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLSpanElement>(null);
  const auroraRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  /* one progress value drives everything: 0 = bar in the button, 1 = dialog at rest */
  const st = useRef({ p: 0, v: 0, target: 0, raf: 0, last: 0, dx: 0, dy: 0, sx: 1, barW: 0, items: [] as HTMLElement[] });
  const titleId = useId();
  const dialogId = useId();

  const paint = () => {
    const m = st.current;
    const room = roomRef.current, beam = beamRef.current, aurora = auroraRef.current, body = bodyRef.current, inner = innerRef.current;
    if (!room || !beam || !aurora || !body || !inner) return;
    const p = m.p;
    const t = clamp01(p / 0.45);
    const squeeze = p < 0 ? Math.max(0.6, 1 + p * 3) : 1;
    const x = m.dx * (1 - t) + (m.barW * (1 - squeeze)) / 2;
    beam.style.transform = `translate(${x.toFixed(2)}px, ${(m.dy * (1 - t)).toFixed(2)}px) scaleX(${((m.sx + (1 - m.sx) * t) * squeeze).toFixed(4)})`;
    aurora.style.opacity = t.toFixed(3);
    room.style.opacity = clamp01(p / 0.5).toFixed(3);
    const b = (p - 0.4) / 0.6;
    const scale = Math.max(0.02, b);
    body.style.opacity = clamp01(b * 4).toFixed(3);
    body.style.transform = `scaleY(${scale.toFixed(4)})`;
    inner.style.transform = `scaleY(${(1 / scale).toFixed(4)})`;
    const step = m.items.length > 1 ? 0.2 / (m.items.length - 1) : 0;
    m.items.forEach((el, i) => {
      const o = clamp01((b - 0.45 - i * step) / 0.35);
      el.style.opacity = o.toFixed(3);
      el.style.transform = `translateY(${((1 - o) * 6).toFixed(2)}px)`;
    });
  };

  const settle = () => {
    const m = st.current;
    m.p = m.target;
    m.v = 0;
    m.raf = 0;
    paint();
    if (m.target === 0) {
      setMounted(false);
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const tick = (now: number) => {
    const m = st.current;
    const dt = m.last ? Math.min(0.032, (now - m.last) / 1000) : 0.016;
    m.last = now;
    const { k, c } = m.target === 1 ? OPEN_SPRING : CLOSE_SPRING;
    for (let i = 0; i < 2; i++) {
      m.v += (k * (m.target - m.p) - c * m.v) * (dt / 2);
      m.p += m.v * (dt / 2);
    }
    if (Math.abs(m.target - m.p) < 0.001 && Math.abs(m.v) < 0.02) return settle();
    paint();
    m.raf = requestAnimationFrame(tick);
  };

  /* a new target mid-flight keeps the current position and velocity */
  const go = (target: number) => {
    const m = st.current;
    const bar = barRef.current?.getBoundingClientRect();
    const box = dialogRef.current?.getBoundingClientRect();
    if (bar && box && box.width > 48) {
      m.dx = bar.left - (box.left + 24);
      m.dy = bar.top - box.top;
      m.sx = bar.width / (box.width - 48);
      m.barW = bar.width;
    }
    m.items = Array.from(innerRef.current?.querySelectorAll<HTMLElement>(`.${s.title}, .${s.content} > *, .${s.actions}`) ?? []);
    if (target === 1 && m.p <= 0.001 && !m.raf) m.v = KICK;
    m.target = target;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(m.raf);
      return settle();
    }
    if (m.raf) return;
    m.last = 0;
    paint();
    m.raf = requestAnimationFrame(tick);
  };

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setWant(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (openProp !== undefined) setWant(openProp);
  }, [openProp]);

  /* the "open" action of the controls panel */
  const firstSignal = useRef(true);
  useEffect(() => {
    if (firstSignal.current) { firstSignal.current = false; return; }
    setWant(true);
  }, [openDialog]);

  useLayoutEffect(() => {
    if (!mounted) {
      if (want) setMounted(true);
      return;
    }
    go(want ? 1 : 0);
    if (!want) return;
    /* on touch, focus the sheet itself so a text field does not raise the keyboard on open */
    const first = window.matchMedia("(pointer: coarse)").matches ? dialogRef.current : dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus({ preventScroll: true });
  }, [want, mounted]);

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  /* keeps the bottom sheet above the on-screen keyboard */
  useEffect(() => {
    const vv = window.visualViewport;
    if (!mounted || !vv) return;
    const fit = () => dialogRef.current?.style.setProperty("--ld-kb", `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); };
  }, [mounted]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <span className={[s.root, className].filter(Boolean).join(" ")} style={style} data-open={mounted ? "" : undefined}>
      <button
        ref={triggerRef}
        type="button"
        className={s.trigger}
        aria-haspopup="dialog"
        aria-expanded={want}
        aria-controls={mounted ? dialogId : undefined}
        onClick={() => setOpen(true)}
      >
        <span ref={barRef} className={s.triggerBar} aria-hidden="true" />
        {label}
      </button>

      {mounted && (
        <>
          <div ref={roomRef} className={s.room} aria-hidden="true" onClick={() => setOpen(false)} />
          <div ref={dialogRef} id={dialogId} className={s.dialog} role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
            <div ref={bodyRef} className={s.body}>
              <div ref={innerRef} className={s.inner}>
                <h2 id={titleId} className={s.title}>{title}</h2>
                {children && <div className={s.content}>{children}</div>}
                <div className={s.actions}>
                  <button type="button" className={s.secondary} onClick={() => setOpen(false)}>{secondaryLabel}</button>
                  <button type="button" className={s.primary} onClick={() => { onPrimary?.(); setOpen(false); }}>{primaryLabel}</button>
                </div>
              </div>
            </div>
            <span ref={beamRef} className={s.beam} aria-hidden="true">
              <span ref={auroraRef} className={s.aurora} />
            </span>
          </div>
        </>
      )}
    </span>
  );
}
