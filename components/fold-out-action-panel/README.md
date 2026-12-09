# Fold-Out Action Panel

A menu button for React whose panel folds out from its top edge, row by row, with a spring.

[Live demo](https://maito.dev/components/fold-out-action-panel) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/fold-out-action-panel.json
```

By hand: copy this folder to `components/maito/fold-out-action-panel/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FoldOutActionPanel } from "@/components/maito/fold-out-action-panel/FoldOutActionPanel";

<FoldOutActionPanel />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `defaultOpen` | Open | `boolean` | `false` | true / false | Start with the panel open. True or false. |
| `actions` | — | `FoldAction[]` | — | — | The rows of the panel, top to bottom |
| `onAction` | — | `(id: string) => void` | — | — |  |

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
