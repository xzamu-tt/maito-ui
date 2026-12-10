# Scribble Select

A segmented control for React that circles the chosen option with a hand-drawn pen loop.

[Live demo](https://maito.dev/components/scribble-select) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/scribble-select.json
```

By hand: copy this folder to `components/maito/scribble-select/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ScribbleSelect } from "@/components/maito/scribble-select/ScribbleSelect";

<ScribbleSelect />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Stroke | `ScribbleSelectVariant` | `"loop"` | "loop", "line" | Loop around the option or a scribbled underline. One of: loop, line. |
| `selected` | Selected | `number` | `1` | 0–3 | Index of the chosen option, starting at 0. From 0 to 3. |
| `options` | — | `string[]` | — | — | The option labels, in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
