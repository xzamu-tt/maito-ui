# Game Track Format Bar

A text-formatting toolbar for React: round toggle buttons on a white bar, where each applied format fills with an aurora disc that springs in.

[Live demo](https://maito.dev/components/game-track-format-bar) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/game-track-format-bar.json
```

By hand: copy this folder to `components/maito/game-track-format-bar/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GameTrackFormatBar } from "@/components/maito/game-track-format-bar/GameTrackFormatBar";

<GameTrackFormatBar />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `GameTrackFormatBarSize` | `"full"` | "full", "compact" | Full buttons or a compact bar. One of: full, compact. |
| `open` | Open | `boolean` | `true` | true / false | Show the bar. Its buttons spring in each time it opens. True or false. |
| `className` | — | `string` | — | — |  |
| `defaultValue` | — | `TrackFormat[]` | — | — |  |
| `formats` | — | `TrackFormat[]` | — | — | Formats shown, in order. |
| `onChange` | — | `(value: TrackFormat[]) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `value` | — | `TrackFormat[]` | — | — | Applied formats. Pass it to control the bar; leave it out and use defaultValue. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
