# Range Capsule

A pill-shaped two-thumb price range slider for React whose thumbs follow the pointer, keep their speed on release and spring onto the nearest step.

[Live demo](https://maito.dev/components/range-capsule) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/range-capsule.json
```

By hand: copy this folder to `components/maito/range-capsule/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RangeCapsule } from "@/components/maito/range-capsule/RangeCapsule";

<RangeCapsule />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `currency` | Currency | `string` | `"$"` | up to 3 characters | Sign shown before prices. Up to 3 characters. |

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
