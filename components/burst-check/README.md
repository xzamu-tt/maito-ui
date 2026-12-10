# Burst Check

A single check box for React that pulls in on press, springs full with an accent fill and a wiped check mark, and throws a ring of sparks.

[Live demo](https://maito.dev/components/burst-check) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/burst-check.json
```

By hand: copy this folder to `components/maito/burst-check/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BurstCheck } from "@/components/maito/burst-check/BurstCheck";

<BurstCheck />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Box shape | `BurstCheckShape` | `"square"` | "square", "round" | Square or round check box. One of: square, round. |
| `label` | Label | `string` | `"Ship it"` | up to 24 characters | Text next to the box. Up to 24 characters. |
| `className` | — | `string` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
