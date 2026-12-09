# Chrysalis Beacon

A hint beacon for React: a small white dot that hatches a hint card when you press it.

[Live demo](https://maito.dev/components/chrysalis-beacon) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/chrysalis-beacon.json
```

By hand: copy this folder to `components/maito/chrysalis-beacon/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ChrysalisBeacon } from "@/components/maito/chrysalis-beacon/ChrysalisBeacon";

<ChrysalisBeacon />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `title` | Title | `string` | `"Shared folder"` | up to 28 characters | First line of the hint. Up to 28 characters. |
| `body` | Text | `string` | `"Files here are visible to your team."` | up to 60 characters | Second line of the hint. Up to 60 characters. |
| `size` | Size | `BeaconSize` | `"regular"` | "compact", "regular", "large" | Size of the beacon and the card. One of: compact, regular, large. |
| `className` | — | `string` | `""` | — |  |
| `onSeen` | — | `() => void` | — | — | Called the first time the hint opens. |
| `style` | — | `CSSProperties` | — | — |  |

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
