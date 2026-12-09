# Track Switch Visibility

A sharing slider for React: drag the thumb along four stops and track pieces hook on one after another to show how far a file travels.

[Live demo](https://maito.dev/components/track-switch-visibility) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/track-switch-visibility.json
```

By hand: copy this folder to `components/maito/track-switch-visibility/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TrackSwitchVisibility } from "@/components/maito/track-switch-visibility/TrackSwitchVisibility";

<TrackSwitchVisibility />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `defaultLevel` | — | `number` | `1` | — |  |
| `level` | — | `number` | — | — |  |
| `levels` | — | `TrackLevel[]` | — | — |  |
| `onLevelChange` | — | `(level: number) => void` | — | — |  |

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
