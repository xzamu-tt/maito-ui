# Arch Gauge

An arch-shaped percent slider for React: an accent line climbs the arch to the value on a spring and the number rolls with it.

[Live demo](https://maito.dev/components/neon-arch-gauge) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/neon-arch-gauge.json
```

By hand: copy this folder to `components/maito/neon-arch-gauge/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { NeonArchGauge } from "@/components/maito/neon-arch-gauge/NeonArchGauge";

<NeonArchGauge />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Value | `number` | `64` | 0–100 | Percent used. From 0 to 100. |
| `label` | Label | `string` | `"Storage"` | up to 16 characters | Text inside the arch. Up to 16 characters. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
