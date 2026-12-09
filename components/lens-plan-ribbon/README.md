# Lens Plan Ribbon

A plan picker for React where a ribbon of plan names slides under a fixed aurora lens and each name turns white as it crosses.

[Live demo](https://maito.dev/components/lens-plan-ribbon) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/lens-plan-ribbon.json
```

By hand: copy this folder to `components/maito/lens-plan-ribbon/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LensPlanRibbon } from "@/components/maito/lens-plan-ribbon/LensPlanRibbon";

<LensPlanRibbon />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "regular"` | `"regular"` | "regular", "compact" | Regular height, or a shorter one. One of: regular, compact. |
| `ariaLabel` | — | `string` | `"Plans"` | — |  |
| `className` | — | `string` | — | — |  |
| `defaultValue` | — | `string` | `"team"` | — |  |
| `key` | — | `Key` | — | — |  |
| `onChange` | — | `(id: string) => void` | — | — |  |
| `plans` | — | `Plan[]` | — | — |  |
| `ref` | — | `RefObject<LensPlanRibbonHandle \| null> \| ((in...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `style` | — | `CSSProperties` | — | — |  |
| `value` | — | `string` | — | — | Controlled selected plan id. |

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
