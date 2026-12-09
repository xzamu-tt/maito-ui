# Orbit Brackets

Two bracket arcs orbit a white disc, grow with progress, face the pointer and close into an aurora ring at 100.

[Live demo](https://maito.dev/components/orbit-brackets) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/orbit-brackets.json
```

By hand: copy this folder to `components/maito/orbit-brackets/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { OrbitBrackets } from "@/components/maito/orbit-brackets/OrbitBrackets";

<OrbitBrackets />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `progress` | Progress | `number` | `64` | 0–100 | 0 to 100; 100 closes the ring. From 0 to 100. |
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
