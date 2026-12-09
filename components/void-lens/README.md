# Void Lens

A draggable round lens for React over a field of 3,214 dots: it opens a hole in the field and lists the records under it.

[Live demo](https://maito.dev/components/void-lens) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/void-lens.json
```

By hand: copy this folder to `components/maito/void-lens/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VoidLens } from "@/components/maito/void-lens/VoidLens";

<VoidLens />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `lens` | Lens | `number` | `220` | 140–300 | Diameter of the lens in pixels. From 140 to 300. |
| `className` | — | `string` | — | — |  |
| `onSelect` | — | `(names: string[]) => void` | — | — | Called with the names of the selected records. |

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
