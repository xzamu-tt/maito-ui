# Napkin Map

A React map surface where nearby place dots gather into a count bubble that bursts back into single places when you tap it.

[Live demo](https://maito.dev/components/napkin-map) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/napkin-map.json
```

By hand: copy this folder to `components/maito/napkin-map/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { NapkinMap } from "@/components/maito/napkin-map/NapkinMap";

<NapkinMap />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `zoom` | Zoom | `number` | `1` | 1–3 × | Closer zoom splits the groups into single places. From 1× to 3×. |
| `className` | — | `string` | — | — |  |
| `defaultZoom` | — | `number` | `1` | — |  |
| `label` | — | `string` | `"Map of saved places"` | — |  |
| `maxZoom` | — | `number` | `3` | — |  |
| `onSelect` | — | `(place: NapkinPlace \| null) => void` | — | — |  |
| `onZoomChange` | — | `(zoom: number) => void` | — | — |  |
| `places` | — | `NapkinPlace[]` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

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
