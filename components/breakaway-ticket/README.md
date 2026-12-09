# Breakaway Ticket

A ticket for React whose stub you drag or click to tear off along a perforation, for boarding passes, event entries and coupons.

[Live demo](https://maito.dev/components/breakaway-ticket) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/breakaway-ticket.json
```

By hand: copy this folder to `components/maito/breakaway-ticket/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BreakawayTicket } from "@/components/maito/breakaway-ticket/BreakawayTicket";

<BreakawayTicket />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `joints` | Joints | `number` | `9` | 6–12 | How many joints hold the stub. From 6 to 12. |
| `ariaLabel` | — | `string` | `"Boarding pass"` | — |  |
| `className` | — | `string` | — | — |  |
| `defaultTorn` | — | `boolean` | `false` | — |  |
| `onTornChange` | — | `(torn: boolean) => void` | — | — |  |
| `seat` | — | `string` | `"14C"` | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `title` | — | `string` | `"Oaxaca"` | — |  |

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
