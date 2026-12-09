# Scribble Meter

A 0 to 10 rating input for React where you rub over an outlined shape and each stretch of rubbing lays down one more layer of purple hatching.

[Live demo](https://maito.dev/components/scribble-meter) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/scribble-meter.json
```

By hand: copy this folder to `components/maito/scribble-meter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ScribbleMeter } from "@/components/maito/scribble-meter/ScribbleMeter";

<ScribbleMeter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `ScribbleShape` | `"drop"` | "drop", "sun", "cloud" | Outline you rub over. One of: drop, sun, cloud. |
| `value` | Value | `number` | `4` | 0–10 | Starting amount of hatching, 0 to 10. From 0 to 10. |
| `onChange` | — | `(value: number) => void` | — | — | Called with the new value after every change. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
