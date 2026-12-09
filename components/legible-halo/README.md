# Legible Halo

A headline for React that measures the contrast behind it and blooms a soft white halo just strong enough to reach a target ratio.

[Live demo](https://maito.dev/components/legible-halo) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/legible-halo.json
```

By hand: copy this folder to `components/maito/legible-halo/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LegibleHalo } from "@/components/maito/legible-halo/LegibleHalo";

<LegibleHalo />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Halo | `HaloVariant` | `"standard"` | "soft", "standard", "band" | Tight per line, padded per line, or one full band. One of: soft, standard, band. |
| `target` | Target | `number` | `4.5` | 3–7 | Contrast ratio the halo tries to reach. From 3 to 7. |
| `halo` | Halo on | `boolean` | `true` | true / false | Show or hide the halo. True or false. |
| `text` | Text | `string` | `"Flights to Lisbon from $480"` | up to 48 characters | Headline set over the field. Up to 48 characters. |
| `shuffle` | Shuffle | `number` | `0` | counter, +1 per press | Move the color field to a new spot. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
