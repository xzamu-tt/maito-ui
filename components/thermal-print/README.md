# Thermal Print

A press-and-hold reaction for React: a fingerprint on a white pad grows and fills with accent light through three levels, then springs into place on release.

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
| `words` | — | `string[]` | — | — | Words for the four heat levels, from none to the hottest. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
