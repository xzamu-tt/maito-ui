# Event Horizon Bin

An archive drop well for React: drag or throw an item in and it breaks into tiles that spiral into the hole while the count rolls up.

[Live demo](https://maito.dev/components/event-horizon-bin) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/event-horizon-bin.json
```

By hand: copy this folder to `components/maito/event-horizon-bin/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EventHorizonBin } from "@/components/maito/event-horizon-bin/EventHorizonBin";

<EventHorizonBin />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `items` | Items | `number` | `5` | 1–8 | How many items sit above the well. From 1 to 8. |
| `flick` | Flick | `boolean` | `true` | true / false | A quick throw toward the well archives the item. True or false. |
| `archived` | Count | `number` | `128` | 0–999 | Count shown in the well before anything is dropped. From 0 to 999. |
| `restore` | Restore | `number` | `0` | counter, +1 per press | Bring every archived item back. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `labels` | — | `string[]` | — | — | Names of the items to archive; `items` shows the first ones. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
