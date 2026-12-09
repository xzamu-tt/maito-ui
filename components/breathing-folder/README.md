# Breathing Folder

A folder button for React that opens its mouth, swallows a dropped photo with a gulp and rolls its count up.

[Live demo](https://maito.dev/components/breathing-folder) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/breathing-folder.json
```

By hand: copy this folder to `components/maito/breathing-folder/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BreathingFolder } from "@/components/maito/breathing-folder/BreathingFolder";

<BreathingFolder />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `breathe` | Breathe | `boolean` | `true` | true / false | The folder breathes in while hovered. True or false. |
| `add` | Add photo | `number` | `0` | counter, +1 per press | Drops one more photo into the folder. A counter. Each increase runs the action once. |
| `className` | — | `string` | `""` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
