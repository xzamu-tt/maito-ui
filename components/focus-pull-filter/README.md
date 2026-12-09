# Focus Pull Filter

A React search filter that never hides results: matching chips pull into sharp focus, the rest stay in place, small and blurred.

[Live demo](https://maito.dev/components/focus-pull-filter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/focus-pull-filter.json
```

By hand: copy this folder to `components/maito/focus-pull-filter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FocusPullFilter } from "@/components/maito/focus-pull-filter/FocusPullFilter";

<FocusPullFilter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Items | `number` | `12` | 6–24 | How many chips to show. From 6 to 24. |
| `query` | Search | `string` | `""` | up to 32 characters | Text in the field. Up to 32 characters. |
| `items` | — | `FocusItem[]` | — | — | The whole collection. Every item stays on screen; only its focus changes. |
| `onSelect` | — | `(item: FocusItem) => void` | — | — | Called when an item in focus is picked with a click or Enter. |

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
