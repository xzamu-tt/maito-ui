// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useMemo, useState, type CSSProperties } from "react";
import "./LightPillarQr.css";
import "../../tokens.css";

export type LightPillarQrProps = {
  /** Ticket code, shown under the tile and encoded in the QR. */
  code?: string;
  className?: string;
};

/* ── a small QR encoder: byte mode, level M, versions 1–6, mask 0 ── */
const RAW = [0, 26, 44, 70, 100, 134, 172];
const EC = [0, 10, 16, 26, 18, 24, 16];
const BLOCKS = [0, 1, 1, 1, 2, 2, 4];
const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
const gmul = (x: number, y: number) => {
  let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
  return z;
};
function divisor(deg: number) {
  const r = new Array<number>(deg).fill(0);
  r[deg - 1] = 1;
  let root = 1;
  for (let i = 0; i < deg; i++) {
    for (let j = 0; j < deg; j++) { r[j] = gmul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; }
    root = gmul(root, 2);
  }
  return r;
}
function remainder(data: number[], div: number[]) {
  const r = new Array<number>(div.length).fill(0);
  for (const b of data) {
    const f = b ^ (r.shift() as number);
    r.push(0);
    div.forEach((c, i) => { r[i] ^= gmul(c, f); });
  }
  return r;
}
function utf8(text: string) {
  const out: number[] = [];
  for (const ch of text) {
    let c = ch.codePointAt(0) as number;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else { out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
  }
  return out;
}
function qrMatrix(text: string): boolean[][] {
  let bytes = utf8(text);
  let v = 1;
  const cap = (ver: number) => RAW[ver] - EC[ver] * BLOCKS[ver];
  while (v < 6 && 12 + bytes.length * 8 > cap(v) * 8) v++;
  bytes = bytes.slice(0, cap(v) - 2);
  const bits: number[] = [];
  const put = (val: number, len: number) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8));
  const total = cap(v) * 8;
  put(0, Math.min(4, total - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let p = 0xec; bits.length < total; p ^= 0xec ^ 0x11) put(p, 8);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  const nb = BLOCKS[v], len = data.length / nb, div = divisor(EC[v]);
  const blocks = Array.from({ length: nb }, (_, i) => data.slice(i * len, (i + 1) * len));
  const ecs = blocks.map(b => remainder(b, div));
  const words: number[] = [];
  for (let i = 0; i < len; i++) blocks.forEach(b => words.push(b[i]));
  for (let i = 0; i < EC[v]; i++) ecs.forEach(e => words.push(e[i]));

  const size = 17 + 4 * v;
  const m = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => { m[y][x] = dark; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (x: number, y: number) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, d !== 2 && d !== 4);
    }
  };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const al = ALIGN[v];
  al.forEach((ay, i) => al.forEach((ax, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  /* format bits for level M (00) and mask 0 */
  let rem = 0;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const fmt = (rem & 0x3ff) ^ 0x5412;
  const bit = (i: number) => ((fmt >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) set(8, i, bit(i));
  set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
  set(8, size - 8, true);
  /* codewords in the zigzag, then mask 0 */
  let k = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
      if (!fn[y][x] && k < words.length * 8) { m[y][x] = ((words[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
    }
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && (x + y) % 2 === 0) m[y][x] = !m[y][x];
  return m;
}

const QZ = 2;
const qrPath = (m: boolean[][]) => {
  let d = "";
  m.forEach((row, r) => row.forEach((on, c) => { if (on) d += `M${c + QZ} ${r + QZ}h1v1h-1z`; }));
  return d;
};

export function LightPillarQr({ code = "ATR-4471", className }: LightPillarQrProps) {
  const qr = useMemo(() => {
    const m = qrMatrix(`https://tickets.example.com/t/${encodeURIComponent(code)}`);
    return { d: qrPath(m), n: m.length + QZ * 2 };
  }, [code]);
  const [open, setOpen] = useState(false);

  return (
    <div className={["maito-light-pillar-qr", open && "maito-light-pillar-qr-open", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className="maito-light-pillar-qr-tile"
        aria-pressed={open}
        aria-label={open ? "Shrink QR code" : "Enlarge QR code"}
        onClick={() => setOpen(o => !o)}
        onKeyDown={e => { if (e.key === "Escape" && open) setOpen(false); }}
      >
        <span className="maito-light-pillar-qr-ring" aria-hidden="true" />
        <span className="maito-light-pillar-qr-face">
          <svg className="maito-light-pillar-qr-code" viewBox={`0 0 ${qr.n} ${qr.n}`} aria-hidden="true">
            <path className="maito-light-pillar-qr-ink" shapeRendering="crispEdges" d={qr.d} />
            {Array.from({ length: qr.n }, (_, y) => (
              <rect key={y} className="maito-light-pillar-qr-row" style={{ "--lpq-b": Math.floor(y / 3) } as CSSProperties} y={y} width={qr.n} height="1" />
            ))}
          </svg>
        </span>
      </button>
      <span className="maito-light-pillar-qr-value">{code}</span>
      <span className="maito-light-pillar-qr-sr" aria-live="polite">{open ? `${code} ready to scan` : ""}</span>
    </div>
  );
}
