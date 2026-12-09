# Droplet Tab Bar

A tab bar for React whose active tab sits on a droplet that squashes, stretches across and settles on the tab you pick.

[Live demo](https://maito.dev/components/droplet-tab-bar) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/droplet-tab-bar.json
```

By hand: copy this folder to `components/maito/droplet-tab-bar/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DropletTabBar } from "@/components/maito/droplet-tab-bar/DropletTabBar";

<DropletTabBar />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `className` | — | `string` | — | — |  |
| `defaultValue` | — | `string` | — | — |  |
| `label` | — | `string` | `"Main"` | — |  |
| `onChange` | — | `(id: string) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `tabs` | — | `DropletTab[]` | — | — |  |
| `value` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
