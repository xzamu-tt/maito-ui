# Density Switch

A three-position density switch for React whose accent thumb leans back, springs to the chosen icon and settles.

[Live demo](https://maito.dev/components/density-switch) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/density-switch.json
```

By hand: copy this folder to `components/maito/density-switch/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DensitySwitch } from "@/components/maito/density-switch/DensitySwitch";

<DensitySwitch />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `density` | Density | `Density` | `"comfortable"` | "comfortable", "default", "compact" | Which of the three densities is selected. One of: comfortable, default, compact. |
| `ariaLabel` | — | `string` | `"List density"` | — |  |
| `className` | — | `string` | — | — |  |
| `labels` | — | `[string, string, string]` | — | — | Names of the three options, in order: comfortable, default, compact. |
| `onDensityChange` | — | `(density: Density) => void` | — | — | Called when the pointer or the keyboard changes the density. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
