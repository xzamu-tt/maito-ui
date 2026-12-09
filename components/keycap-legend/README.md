# Keycap Legend

A keyboard shortcut shown as white keycaps for React: the caps sink when you hold the real keys and an aurora glides through them when the shortcut fires.

[Live demo](https://maito.dev/components/keycap-legend) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/keycap-legend.json
```

By hand: copy this folder to `components/maito/keycap-legend/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { KeycapLegend } from "@/components/maito/keycap-legend/KeycapLegend";

<KeycapLegend />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `index` | Shortcut | `number` | `0` | 0–3 | Which shortcut is shown, counting from 0. From 0 to 3. |
| `listen` | Listen | `boolean` | `true` | true / false | React to the real keyboard while the piece is on the page. True or false. |
| `play` | Play | `number` | `0` | counter, +1 per press | Press the shortcut on its own. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onTrigger` | — | `(shortcut: Shortcut, index: number) => void` | — | — | Called when the shortcut is typed, clicked or played. |
| `shortcuts` | — | `Shortcut[]` | — | — | The shortcuts to choose from. Defaults to four common ones. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
