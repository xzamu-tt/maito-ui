# Groove Scrubber

A spiral slider for React: spin the disc to move along one long groove, with inertia on release and a rubber-band at both ends.

[Live demo](https://maito.dev/components/groove-scrubber) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/groove-scrubber.json
```

By hand: copy this folder to `components/maito/groove-scrubber/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GrooveScrubber } from "@/components/maito/groove-scrubber/GrooveScrubber";

<GrooveScrubber />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `position` | Position | `number` | `64` | 0–100 | Where the needle sits, from rim to center. From 0 to 100. |
| `ariaLabel` | — | `string` | `"Scrub position"` | — |  |
| `className` | — | `string` | — | — |  |
| `onScrub` | — | `(value: number) => void` | — | — | Called with the value under the needle, 0 to 100. |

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
