# Mirrorball Picker

A random picker for React: pull the cord and a light hops along the options, slows down and stops on one.

[Live demo](https://maito.dev/components/mirrorball-picker) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/mirrorball-picker.json
```

By hand: copy this folder to `components/maito/mirrorball-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MirrorballPicker } from "@/components/maito/mirrorball-picker/MirrorballPicker";

<MirrorballPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Options | `number` | `8` | 3–12 | How many options are in the row. From 3 to 12. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Clear the pick. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `items` | — | `string[]` | — | — | Option labels; the first `count` are used. |
| `onPick` | — | `(item: string) => void` | — | — | Called with the picked option. |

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
