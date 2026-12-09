# Quota Mouth

A storage quota meter for React drawn as a round mouth that chews and swallows one stripe of free space for each unit used.

[Live demo](https://maito.dev/components/quota-mouth) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/quota-mouth.json
```

By hand: copy this folder to `components/maito/quota-mouth/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { QuotaMouth } from "@/components/maito/quota-mouth/QuotaMouth";

<QuotaMouth />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `used` | Used | `number` | `38.4` | 0–50 | Units in use. From 0 to 50. |
| `total` | Total | `number` | `50` | 20–100 | Starting size of the plan. From 20 to 100. |
| `step` | Step | `number` | `10` | 5–20 | Units added on each expand. From 5 to 20. |
| `unit` | Unit | `string` | `"GB"` | up to 6 characters | Unit after the total. Up to 6 characters. |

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
