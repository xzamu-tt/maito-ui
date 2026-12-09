# Loose Plate Trial

A sign-up plate for React that sits tilted, straightens with every save and springs flat when pressed.

[Live demo](https://maito.dev/components/loose-plate-trial) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/loose-plate-trial.json
```

By hand: copy this folder to `components/maito/loose-plate-trial/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LoosePlateTrial } from "@/components/maito/loose-plate-trial/LoosePlateTrial";

<LoosePlateTrial />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "full"` | `"full"` | "full", "compact" | Full plate or a compact one. One of: full, compact. |
| `saves` | Saves | `number` | `0` | 0–4 | Valuable actions so far. Each one straightens the plate. From 0 to 4. |
| `signedUp` | Signed up | `boolean` | `false` | true / false | Stick the plate flat. True or false. |
| `label` | Label | `string` | `"Sign up"` | up to 12 characters | Text on the loose plate. Up to 12 characters. |
| `doneLabel` | Done label | `string` | `"Yours"` | up to 12 characters | Text once the plate is stuck. Up to 12 characters. |
| `className` | — | `string` | — | — |  |
| `onSignUp` | — | `() => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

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
