# Fabric Roll Slider

A React amount slider whose value tag leans against the drag and swings to rest when the thumb lands on a step.

[Live demo](https://maito.dev/components/fabric-roll-slider) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/fabric-roll-slider.json
```

By hand: copy this folder to `components/maito/fabric-roll-slider/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FabricRollSlider } from "@/components/maito/fabric-roll-slider/FabricRollSlider";

<FabricRollSlider />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Amount | `number` | `3750` | 0–10000 | Starting amount of the slider. From 0 to 10000. |
| `onChange` | — | `(value: number) => void` | — | — | Called with the new amount. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
