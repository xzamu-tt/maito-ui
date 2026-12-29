# Suspended Quota

A storage meter for React where every file is a pill in the bar: pull one out and the rest spring together while the number rolls down.

[Live demo](https://maito.dev/components/suspended-quota) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/suspended-quota.json
```

By hand: copy this folder to `components/maito/suspended-quota/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SuspendedQuota } from "@/components/maito/suspended-quota/SuspendedQuota";

<SuspendedQuota />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `capacity` | Capacity | `number` | `10` | 5–15 | Quota in GB. From 5 to 15. |
| `add` | Add file | `number` | `0` | counter, +1 per press | Drops a new file into the bar. A counter. Each increase runs the action once. |
| `remove` | Remove file | `number` | `0` | counter, +1 per press | Pulls the focused or last file out. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `files` | — | `QuotaFile[]` | — | — | Files in the meter at the start, sizes in GB. |
| `pool` | — | `QuotaFile[]` | — | — | Files dropped in by `add`, reused in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
