# Postmark Progress

A strip of date tiles for React where pressing a day stamps an accent postmark over it.

[Live demo](https://maito.dev/components/postmark-progress) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/postmark-progress.json
```

By hand: copy this folder to `components/maito/postmark-progress/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PostmarkProgress } from "@/components/maito/postmark-progress/PostmarkProgress";

<PostmarkProgress />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `trip` | Trip | `PostmarkTrip` | `"greece"` | "greece", "japan", "paris" | Which set of dates the strip shows. One of: greece, japan, paris. |
| `done` | Stamped | `number` | `1` | 0–5 | How many days are already stamped. From 0 to 5. |
| `className` | — | `string` | `""` | — |  |
| `trips` | — | `Record<PostmarkTrip, PostmarkDates>` | — | — | The date set behind each trip: month label, first day and number of days. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
