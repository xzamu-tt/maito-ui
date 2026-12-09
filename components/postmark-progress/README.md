# Postmark Progress

A strip of date tiles for React where pressing a day stamps a purple postmark over it.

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
