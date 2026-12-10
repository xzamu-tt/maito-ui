# Pace Slider

A pace slider for React whose thumb follows the pointer, keeps its speed on release and springs to the nearest step under a value chip with rolling digits.

[Live demo](https://maito.dev/components/pace-slider) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/pace-slider.json
```

By hand: copy this folder to `components/maito/pace-slider/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PaceSlider } from "@/components/maito/pace-slider/PaceSlider";

<PaceSlider />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `scenario` | Scale | `PaceScenario` | `"course"` | "course", "savings" | Switch between tasks per week and money per month. One of: course, savings. |
| `pace` | Pace | `number` | `30` | 0–100 % | Moves the slider along its scale, from slowest to fastest. From 0% to 100%. |
| `className` | — | `string` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
