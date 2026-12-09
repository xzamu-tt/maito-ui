# Zero-G Slide

A slide-to-confirm control for React where the knob lets go of the pointer and drifts the rest of the way once it passes the point of no return.

[Live demo](https://maito.dev/components/zero-g-slide) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/zero-g-slide.json
```

By hand: copy this folder to `components/maito/zero-g-slide/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ZeroGSlide } from "@/components/maito/zero-g-slide/ZeroGSlide";

<ZeroGSlide />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Slide to confirm"` | up to 24 characters | Text inside the rail. Changing it resets the slider. Up to 24 characters. |
| `doneLabel` | Done label | `string` | `"Confirmed"` | up to 16 characters | Text shown once confirmed. Up to 16 characters. |
| `threshold` | Point of no return | `number` | `0.7` | 0.3–0.95 | How far along the rail the knob takes over. From 0.3 to 0.95. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Sends the knob back to the start. A counter. Each increase runs the action once. |
| `disabled` | Disabled | `boolean` | `false` | true / false | Dims the rail and blocks input. True or false. |
| `ariaLabel` | — | `string` | `""` | — | Spoken name of the slider; defaults to the label. |
| `className` | — | `string` | `""` | — |  |
| `onConfirm` | — | `() => void` | — | — |  |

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
