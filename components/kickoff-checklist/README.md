# Kickoff Checklist

A setup checklist for React whose circles bloom into an accent tick while a line strikes through the finished step.

[Live demo](https://maito.dev/components/kickoff-checklist) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/kickoff-checklist.json
```

By hand: copy this folder to `components/maito/kickoff-checklist/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { KickoffChecklist } from "@/components/maito/kickoff-checklist/KickoffChecklist";

<KickoffChecklist />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | View | `"next" \| "list"` | `"list"` | "list", "next" | Show every step or only the next one. One of: list, next. |
| `done` | Done | `number` | `2` | 0–5 | Steps already done when it loads. From 0 to 5. |
| `steps` | — | `string[]` | — | — | Step names, in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
