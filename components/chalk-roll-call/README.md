# Chalk Roll Call

A sign-in field for React: press Enter and the typed letters peel off and fly into a counter that rolls up by one.

[Live demo](https://maito.dev/components/chalk-roll-call) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/chalk-roll-call.json
```

By hand: copy this folder to `components/maito/chalk-roll-call/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ChalkRollCall } from "@/components/maito/chalk-roll-call/ChalkRollCall";

<ChalkRollCall />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Count | `number` | `128` | 0–999 | People who signed before. From 0 to 999. |
| `placeholder` | Placeholder | `string` | `"Your name"` | up to 20 characters | Text in the empty field. Up to 20 characters. |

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
