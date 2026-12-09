# Light Pillar QR

A QR code tile for React that rests small with half-shut blinds and springs up to scan size when pressed.

[Live demo](https://maito.dev/components/light-pillar-qr) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/light-pillar-qr.json
```

By hand: copy this folder to `components/maito/light-pillar-qr/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LightPillarQr } from "@/components/maito/light-pillar-qr/LightPillarQr";

<LightPillarQr />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `code` | Code | `string` | `"ATR-4471"` | up to 12 characters | Code shown under the tile and encoded in the QR. Up to 12 characters. |
| `className` | — | `string` | — | — |  |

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
