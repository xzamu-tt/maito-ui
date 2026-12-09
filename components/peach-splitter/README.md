# Pill Splitter

A secret reveal for React: a pill that splits in two while held and shows the hidden value in the gap.

[Live demo](https://maito.dev/components/peach-splitter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peach-splitter.json
```

By hand: copy this folder to `components/maito/peach-splitter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeachSplitter } from "@/components/maito/peach-splitter/PeachSplitter";

<PeachSplitter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `secret` | Secret | `string` | `"4F9A-K27Q"` | up to 12 characters | The value hidden inside. Up to 12 characters. |
| `label` | Label | `string` | `"API key"` | up to 20 characters | Text on the pill. Up to 20 characters. |
| `openTime` | Open time | `number` | `8` | 3–15 | Seconds the pill stays open after Enter. From 3 to 15. |
| `className` | — | `string` | `""` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
