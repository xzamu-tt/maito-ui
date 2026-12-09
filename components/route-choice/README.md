# Route Choice

A shipping speed picker for React that draws each option as a route from start to goal, wiggling more the longer it takes.

[Live demo](https://maito.dev/components/route-choice) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/route-choice.json
```

By hand: copy this folder to `components/maito/route-choice/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RouteChoice } from "@/components/maito/route-choice/RouteChoice";

<RouteChoice />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `orient` | Direction | `"wide" \| "tall"` | `"wide"` | "wide", "tall" | Routes run across or down. One of: wide, tall. |
| `selected` | Selected | `number` | `0` | 0–2 | Index of the chosen route, starting at 0. From 0 to 2. |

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
