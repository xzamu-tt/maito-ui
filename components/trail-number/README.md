# Trail Number

A number for React that springs to its new level and leaves faded copies behind; tap it to read the earlier values side by side.

[Live demo](https://maito.dev/components/trail-number) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/trail-number.json
```

By hand: copy this folder to `components/maito/trail-number/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TrailNumber } from "@/components/maito/trail-number/TrailNumber";

<TrailNumber />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Value | `number` | `72` | 0–100 | The number shown now, from 0 to 100. From 0 to 100. |
| `trail` | Trail | `number` | `3` | 0–4 | How many earlier values stay behind. From 0 to 4. |
| `label` | Label | `string` | `"Active users"` | up to 24 characters | Name read by screen readers. Up to 24 characters. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
