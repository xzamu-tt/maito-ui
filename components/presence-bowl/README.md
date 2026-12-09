# Presence Bowl

A presence indicator for React that shows the people online as avatars floating in a bowl; hovering one holds it still and shows its name.

[Live demo](https://maito.dev/components/presence-bowl) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/presence-bowl.json
```

By hand: copy this folder to `components/maito/presence-bowl/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PresenceBowl } from "@/components/maito/presence-bowl/PresenceBowl";

<PresenceBowl />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `BowlShape` | `"bowl"` | "bowl", "circle", "pill" | Outline of the bowl. One of: bowl, circle, pill. |
| `maxFull` | Full avatars | `number` | `8` | 0–14 | How many people show as full avatars; the rest swim as dots. From 0 to 14. |
| `ariaLabel` | — | `string` | `"People online"` | — |  |
| `className` | — | `string` | — | — |  |
| `dotR` | — | `number` | `5` | — |  |
| `fishR` | — | `number` | `17` | — |  |
| `people` | — | `Person[]` | — | — |  |
| `size` | — | `BowlSize` | — | — | Explicit size; overrides `shape`. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
