# Status Face

A health slider for React with a face: tap or slide the track under it and its gesture changes as the percentage crosses each state.

[Live demo](https://maito.dev/components/status-face) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/status-face.json
```

By hand: copy this folder to `components/maito/status-face/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StatusFace } from "@/components/maito/status-face/StatusFace";

<StatusFace />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `health` | Health | `number` | `72` | 0–100 | Health from 0 to 100; the gesture follows it. From 0 to 100. |
| `className` | — | `string` | — | — |  |
| `names` | — | `string[]` | — | — | Names for the five states, healthiest first. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
