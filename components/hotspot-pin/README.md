# Hotspot Pin

A hotspot pin for React that dips, springs open and releases a short label above it, with one ripple and an aurora-filled dot while open.

[Live demo](https://maito.dev/components/hotspot-pin) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/hotspot-pin.json
```

By hand: copy this folder to `components/maito/hotspot-pin/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HotspotPin } from "@/components/maito/hotspot-pin/HotspotPin";

<HotspotPin />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Sales peak"` | up to 24 characters | Text shown above the pin when it is open. Up to 24 characters. |
| `open` | Open | `boolean` | `false` | true / false | Open or close the pin. True or false. |
| `className` | — | `string` | — | — |  |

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
