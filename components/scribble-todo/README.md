# Scribble Todo

A single task checkbox for React with a hand-drawn box, where checking draws a tick and a pen stroke through the text.

[Live demo](https://maito.dev/components/scribble-todo) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/scribble-todo.json
```

By hand: copy this folder to `components/maito/scribble-todo/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ScribbleTodo } from "@/components/maito/scribble-todo/ScribbleTodo";

<ScribbleTodo />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Buy flowers"` | up to 24 characters | Text of the task. Up to 24 characters. |
| `checked` | Checked | `boolean` | `false` | true / false | Marks the task as done. True or false. |
| `className` | — | `string` | — | — |  |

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
