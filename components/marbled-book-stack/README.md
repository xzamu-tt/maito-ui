# Marbled Book Stack

A 3D pile of books for React; press one and it springs off the stack and turns its cover to face you.

[Live demo](https://maito.dev/components/marbled-book-stack) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/marbled-book-stack.json
```

By hand: copy this folder to `components/maito/marbled-book-stack/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MarbledBookStack } from "@/components/maito/marbled-book-stack/MarbledBookStack";

<MarbledBookStack />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Books | `number` | `5` | 2–8 | Number of books on the stack. From 2 to 8. |
| `lifted` | Lifted | `number` | `4` | -1–7 | Book lifted off the stack, from 0; −1 for none. From -1 to 7. |
| `books` | — | `StackBook[]` | — | — | Up to eight books, bottom first. |
| `className` | — | `string` | — | — |  |
| `onLift` | — | `(index: number) => void` | — | — |  |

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
