# Cutout Diff

A single tracked change for React: removed and added text sit as two slips, and accept or reject drops one away while the other glides to center.

[Live demo](https://maito.dev/components/cutout-diff) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/cutout-diff.json
```

By hand: copy this folder to `components/maito/cutout-diff/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CutoutDiff } from "@/components/maito/cutout-diff/CutoutDiff";

<CutoutDiff />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `before` | Before | `string` | `"within 14 days"` | up to 24 characters | Text the change removes. Up to 24 characters. |
| `after` | After | `string` | `"at any time"` | up to 24 characters | Text the change adds. Up to 24 characters. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Reopen the change. A counter. Each increase runs the action once. |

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
