# Print Stack

A pile of four numbered cards for React: click or throw the front card and it flies out and tucks in at the back.

[Live demo](https://maito.dev/components/print-stack) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/print-stack.json
```

By hand: copy this folder to `components/maito/print-stack/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PrintStack } from "@/components/maito/print-stack/PrintStack";

<PrintStack />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Layout | `PrintStackVariant` | `"stack"` | "stack", "fan" | A tight pile or a spread fan. One of: stack, fan. |
| `front` | Front | `number` | `0` | 0–3 | Index of the print on top, starting at 0. From 0 to 3. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
