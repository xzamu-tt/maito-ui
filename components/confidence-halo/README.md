# Confidence Halo

A confidence meter for React: a suggestion pill ringed by a tilted arc that springs to the percent while the number rolls beside it.

[Live demo](https://maito.dev/components/confidence-halo) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/confidence-halo.json
```

By hand: copy this folder to `components/maito/confidence-halo/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ConfidenceHalo } from "@/components/maito/confidence-halo/ConfidenceHalo";

<ConfidenceHalo />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `confidence` | Confidence | `number` | `82` | 0–100 | Confidence in percent. From 0 to 100. |
| `threshold` | Threshold | `number` | `50` | 0–100 | Below this percent the arc turns grey. From 0 to 100. |
| `text` | Text | `string` | `"Move standup to Thursday"` | up to 32 characters | Pill text. Up to 32 characters. |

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
