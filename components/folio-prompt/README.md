# Folio Effort

An effort slider for React with six columns that rise and fill with a purple gradient, one after another.

[Live demo](https://maito.dev/components/folio-prompt) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/folio-prompt.json
```

By hand: copy this folder to `components/maito/folio-prompt/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FolioPrompt } from "@/components/maito/folio-prompt/FolioPrompt";

<FolioPrompt />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `effort` | Effort | `number` | `3` | 1–6 | How many columns are lit, from fast to deep. From 1 to 6. |
| `className` | — | `string` | `""` | — |  |
| `onEffortChange` | — | `(effort: number) => void` | — | — |  |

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
