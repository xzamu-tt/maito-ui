// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import "./PixelUploadQueue.css";
import "../../tokens.css";

type Upload = { id: number; name: string; mb: number; done: number; error: boolean; fail: number };

const SEG = 24;

/* simulated files, small enough that the opening run ends in under 3 s */
export type PixelUploadFile = {
  name: string;
  /** Size in MB. */
  mb: number;
  /** Fraction (0 to 1) at which the simulated upload fails; 0 never fails. */
  fail?: number;
};

export const DEFAULT_FILES: PixelUploadFile[] = [
  { name: "beach_1998.jpg", mb: 1.2 },
  { name: "mixtape_side_a.mp3", mb: 1.8 },
  { name: "tickets.pdf", mb: 0.6 },
  { name: "sunset.mov", mb: 1.6, fail: 0.62 },
];
export const DEFAULT_EXTRA_FILES: PixelUploadFile[] = [
  { name: "float.png", mb: 1.6 },
  { name: "wave_radio.wav", mb: 4.2 },
  { name: "bar_menu.pdf", mb: 0.9 },
  { name: "dive.mov", mb: 7.4 },
];

const toUploads = (list: PixelUploadFile[]): Upload[] =>
  list.map((f, i) => ({ id: i + 1, name: f.name, mb: f.mb, done: 0, error: false, fail: f.fail ?? 0 }));

const activeOf = (files: Upload[]) => files.find(a => !a.error && a.done < a.mb);
type Vars = CSSProperties & Record<`--${string}`, string | number>;

export function PixelUploadQueue({
  add = 0,
  speed = 1.8,
  files: initialFiles = DEFAULT_FILES,
  extraFiles: EXTRA = DEFAULT_EXTRA_FILES,
}: {
  add?: number;
  speed?: number;
  /** Files in the queue at the start. */
  files?: PixelUploadFile[];
  /** Files queued, in turn, each time `add` changes. */
  extraFiles?: PixelUploadFile[];
}) {
  const [files, setFiles] = useState<Upload[]>(() => toUploads(initialFiles));
  const [fresh, setFresh] = useState(-1);
  const added = useRef(add);
  const nextId = useRef(initialFiles.length + 1);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const active = activeOf(files);
  const moving = !!active;

  /* the clock only runs while a file is uploading */
  useEffect(() => {
    if (!moving) return;
    let raf = 0, t0 = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.1, (t - t0) / 1000);
      t0 = t;
      setFiles(list => {
        const a = activeOf(list);
        if (!a) return list;
        let done = Math.min(a.mb, a.done + Math.max(0.1, speedRef.current) * dt);
        let error = false, fail = a.fail;
        if (fail && done >= a.mb * fail) { done = a.mb * fail; error = true; fail = 0; }
        return list.map(f => f.id === a.id ? { ...f, done, error, fail } : f);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [moving]);

  /* every bump of `add` queues another simulated file */
  useEffect(() => {
    if (add === added.current) return;
    added.current = add;
    const id = nextId.current++;
    const { name, mb } = EXTRA[id % EXTRA.length];
    setFiles(l => [...l, { id, name, mb, done: 0, error: false, fail: 0 }]);
    setFresh(id);
  }, [add]);

  /* a failed or finished file uploads again */
  const restart = (id: number) =>
    setFiles(l => l.map(a => a.id === id && (a.error || a.done >= a.mb) ? { ...a, error: false, done: 0 } : a));

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const li = (e.target as Element).closest<HTMLElement>("li");
    if (!li) return;
    const btn = (el: Element | null) => el?.querySelector<HTMLElement>("button");
    if (e.key === "Delete" || e.key === "Backspace") {
      const other = btn(li.nextElementSibling) || btn(li.previousElementSibling);
      const id = Number(li.dataset.id);
      setFiles(l => l.filter(a => a.id !== id));
      other?.focus();
    }
    else if (e.key === "ArrowDown") { e.preventDefault(); btn(li.nextElementSibling)?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); btn(li.previousElementSibling)?.focus(); }
  };

  const status = active ? "Uploading" : files.some(a => a.error) ? "Failed" : "Done";

  return (
    <div className="maito-pixel-upload-queue">
      <ul className="maito-pixel-upload-queue-list" aria-label="Upload queue" onKeyDown={onKey}>
        {files.map(a => {
          const fp = a.done / a.mb, done = fp >= 1;
          const on = Math.round(fp * SEG), pct = Math.floor(fp * 100);
          return (
            <li
              key={a.id}
              data-id={a.id}
              className={"maito-pixel-upload-queue-file" + (a.error ? " maito-pixel-upload-queue-error" : "") + (done ? " maito-pixel-upload-queue-done" : "") + (a.id === fresh ? " maito-pixel-upload-queue-new" : "")}
            >
              <button
                type="button"
                className="maito-pixel-upload-queue-row"
                aria-label={`${a.name}, ${a.error ? "failed, retry" : done ? "done" : pct + " percent"}`}
                onClick={() => restart(a.id)}
              >
                <span className="maito-pixel-upload-queue-name">{a.name}</span>
                <span className="maito-pixel-upload-queue-pct">
                  {a.error ? "Retry" : done ? (
                    <svg className="maito-pixel-upload-queue-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
                  ) : `${pct}%`}
                </span>
                <span className="maito-pixel-upload-queue-track" aria-hidden="true">
                  {Array.from({ length: SEG }, (_, i) => (
                    <i key={i} className={"maito-pixel-upload-queue-seg" + (i < on ? " maito-pixel-upload-queue-on" : "")} style={{ "--i": i } as Vars} />
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <span className="maito-pixel-upload-queue-status" aria-live="polite">{status}</span>
    </div>
  );
}
