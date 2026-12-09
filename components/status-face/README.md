# Status Face

A health slider for React drawn as a face: drag it up or down and its gesture changes as the percentage crosses each state.

[Live demo](https://maito.dev/components/status-face) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/status-face.json
```

By hand: copy this folder to `components/maito/status-face/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StatusFace } from "@/components/maito/status-face/StatusFace";

<StatusFace />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `health` | Health | `number` | `72` | 0–100 | Health from 0 to 100; the gesture follows it. From 0 to 100. |
| `className` | — | `string` | — | — |  |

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
