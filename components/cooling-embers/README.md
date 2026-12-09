# Cooling Embers

A message row for React whose ember edge drains as the message ages, with a press-and-hold that rekindles it.

[Live demo](https://maito.dev/components/cooling-embers) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/cooling-embers.json
```

By hand: copy this folder to `components/maito/cooling-embers/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CoolingEmbers } from "@/components/maito/cooling-embers/CoolingEmbers";

<CoolingEmbers />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `elapsed` | Elapsed | `number` | `0` | 0–24 | Hours that pass on the message clock. From 0 to 24. |
| `label` | Label | `string` | `"Payment failed"` | up to 28 characters | Title of the message. Up to 28 characters. |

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
