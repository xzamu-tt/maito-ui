# Darkroom Skeleton

A loading skeleton card for React that comes into focus like a developing photo, then springs into place under one aurora pass.

[Live demo](https://maito.dev/components/darkroom-skeleton) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/darkroom-skeleton.json
```

By hand: copy this folder to `components/maito/darkroom-skeleton/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DarkroomSkeleton } from "@/components/maito/darkroom-skeleton/DarkroomSkeleton";

<DarkroomSkeleton />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `auto` | Auto | `boolean` | `true` | true / false | Develop on its own; off follows Progress. True or false. |
| `progress` | Progress | `number` | `62` | 0–100 | Loading progress when Auto is off. From 0 to 100. |
| `refresh` | Refresh | `number` | `0` | counter, +1 per press | Develop the card again. A counter. Each increase runs the action once. |
| `title` | Title | `string` | `"Halo Cap"` | up to 18 characters | Product name on the card. Up to 18 characters. |
| `price` | Price | `number` | `549` | 0–1000 | Price the number rolls up to. From 0 to 1000. |
| `onRefresh` | — | `() => void` | — | — |  |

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
