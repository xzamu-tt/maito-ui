# Diagonal Compare

A before and after slider for React whose diagonal cut follows the pointer, keeps its speed on release and catches the middle.

[Live demo](https://maito.dev/components/diagonal-compare) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/diagonal-compare.json
```

By hand: copy this folder to `components/maito/diagonal-compare/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DiagonalCompare } from "@/components/maito/diagonal-compare/DiagonalCompare";

<DiagonalCompare />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `split` | Split | `number` | `50` | 0–100 | Where the cut sits. 100 shows only the first layer. From 0 to 100. |
| `angle` | Angle | `number` | `45` | -90–90 | Angle of the cut in degrees. From -90 to 90. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
