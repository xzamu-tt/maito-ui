# Thermal Print

A press-and-hold reaction for React: a fingerprint on a white pad grows and fills with purple light through three levels, then springs into place on release.

[Live demo](https://maito.dev/components/thermal-print) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/thermal-print.json
```

By hand: copy this folder to `components/maito/thermal-print/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ThermalPrint } from "@/components/maito/thermal-print/ThermalPrint";

<ThermalPrint />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `ridges` | Ridges | `boolean` | `true` | true / false | Fingertip ridges inside the print. True or false. |
| `reset` | Clear | `number` | `0` | counter, +1 per press | Remove your print. A counter. Each increase runs the action once. |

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
