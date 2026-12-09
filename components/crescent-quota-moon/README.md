# Crescent Quota Moon

A quota meter for React drawn as a moon: its lit share matches the count, and you drag the shadow or press the moon to change it.

[Live demo](https://maito.dev/components/crescent-quota-moon) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/crescent-quota-moon.json
```

By hand: copy this folder to `components/maito/crescent-quota-moon/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CrescentQuotaMoon } from "@/components/maito/crescent-quota-moon/CrescentQuotaMoon";

<CrescentQuotaMoon />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"large" \| "small" \| "medium"` | `"medium"` | "small", "medium", "large" | Size of the moon. One of: small, medium, large. |
| `max` | Limit | `number` | `6` | 3–10 | How many fit in the quota. From 3 to 10. |
| `add` | Add | `number` | `0` | counter, +1 per press | Adds one to the count. A counter. Each increase runs the action once. |
| `remove` | Remove | `number` | `0` | counter, +1 per press | Removes one from the count. A counter. Each increase runs the action once. |
| `label` | Label | `string` | `"Selected"` | up to 16 characters | Text under the count. Up to 16 characters. |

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
