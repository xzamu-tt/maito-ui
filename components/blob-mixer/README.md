# Blob Mixer

A budget split for React drawn as round blobs, where dragging a blob's edge grows it and the others shrink and repack.

[Live demo](https://maito.dev/components/blob-mixer) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/blob-mixer.json
```

By hand: copy this folder to `components/maito/blob-mixer/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BlobMixer } from "@/components/maito/blob-mixer/BlobMixer";

<BlobMixer />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Parts | `number` | `4` | 2–4 | How many blobs share the total. From 2 to 4. |
| `unit` | Unit | `"percent" \| "amount"` | `"percent"` | "percent", "amount" | Show each share as a percent or as money. One of: percent, amount. |
| `total` | Total | `number` | `12000` | 1000–50000 | Budget shown in the money unit. From 1000 to 50000. |
| `ariaLabel` | — | `string` | `"Budget split"` | — |  |
| `className` | — | `string` | — | — |  |
| `currency` | — | `string` | `"$"` | — |  |
| `items` | — | `BlobMixerItem[]` | — | — |  |
| `onChange` | — | `(split: { name: string; percent: number; }[])...` | — | — | Called with the rounded percent of each item after a change. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
