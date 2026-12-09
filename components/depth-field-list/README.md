# Depth Field List

A priority list for React that shows importance as depth: near rows are large and sharp, far rows shrink and soften, and you drag a row to change its depth.

[Live demo](https://maito.dev/components/depth-field-list) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/depth-field-list.json
```

By hand: copy this folder to `components/maito/depth-field-list/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DepthFieldList } from "@/components/maito/depth-field-list/DepthFieldList";

<DepthFieldList />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Rows | `number` | `6` | 3–8 | How many rows in the list. From 3 to 8. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Put every row back. A counter. Each increase runs the action once. |
| `items` | — | `DepthItem[]` | — | — | Rows with their depth: 0 is near and urgent, 2 is far and can wait. |
| `onChange` | — | `(items: DepthItem[]) => void` | — | — | Called with the new list after a row moves. |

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
