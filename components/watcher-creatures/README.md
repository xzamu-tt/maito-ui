# Watcher Creatures

Alerts for React drawn as small ink creatures in a white pill; their eyes follow the pointer, and pressing one makes it hop and fall asleep in an aurora fill.

[Live demo](https://maito.dev/components/watcher-creatures) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/watcher-creatures.json
```

By hand: copy this folder to `components/maito/watcher-creatures/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WatcherCreatures } from "@/components/maito/watcher-creatures/WatcherCreatures";

<WatcherCreatures />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Alerts | `number` | `3` | 0–4 | How many alerts are open. From 0 to 4. |
| `size` | Size | `WatcherCreaturesSize` | `"s"` | "s", "l" | Creature size. One of: s, l. |
| `ariaLabel` | — | `string` | `"Alerts"` | — |  |
| `className` | — | `string` | `""` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
