# Gaze Citations

A citation marker for React drawn as an eye: it opens when the source is verified, its numbered pupil follows the pointer and it lights up when selected.

[Live demo](https://maito.dev/components/gaze-citations) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/gaze-citations.json
```

By hand: copy this folder to `components/maito/gaze-citations/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GazeCitations } from "@/components/maito/gaze-citations/GazeCitations";

<GazeCitations />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `number` | Number | `number` | `1` | 1–9 | Citation number shown in the pupil. From 1 to 9. |
| `selected` | Selected | `boolean` | `false` | true / false | Fills the pupil with the accent gradient. True or false. |
| `size` | Size | `"compact" \| "regular"` | `"regular"` | "regular", "compact" | Regular or compact eye. One of: regular, compact. |
| `verify` | Verify again | `number` | `0` | counter, +1 per press | Closes the eye and opens it again. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Source"` | — |  |
| `className` | — | `string` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `verifyDelay` | — | `number` | `500` | — | Milliseconds the eye stays closed before it opens. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
