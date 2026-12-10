# Plush Segmented Control

A segmented control for React whose picked segment inflates with a spring and nudges its neighbours aside.

[Live demo](https://maito.dev/components/plush-segmented-control) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/plush-segmented-control.json
```

By hand: copy this folder to `components/maito/plush-segmented-control/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PlushSegmentedControl } from "@/components/maito/plush-segmented-control/PlushSegmentedControl";

<PlushSegmentedControl />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Selection | `SelectionMode` | `"one"` | "one", "many" | Pick one segment at a time or several at once. One of: one, many. |
| `selected` | Picked | `number` | `1` | 1–4 | Which segment is picked, or how many from the first. From 1 to 4. |
| `ariaLabel` | — | `string` | `"Category"` | — |  |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(picked: string[], mode: SelectionMode) => void` | — | — | Called with the picked option ids whenever the selection or the mode changes. |
| `options` | — | `PlushSegmentOption[]` | — | — | The segments, in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
