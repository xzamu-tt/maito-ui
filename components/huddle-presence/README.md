# Huddle Presence

An avatar huddle for React: overlapping avatars squeeze together, then spring apart on hover or focus, and one press follows a person with an accent ring.

[Live demo](https://maito.dev/components/huddle-presence) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/huddle-presence.json
```

By hand: copy this folder to `components/maito/huddle-presence/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HuddlePresence } from "@/components/maito/huddle-presence/HuddlePresence";

<HuddlePresence />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `people` | People | `number` | `6` | 1–8 | How many avatars are in the huddle, from 1 to 8. From 1 to 8. |
| `className` | — | `string` | — | — |  |
| `names` | — | `string[]` | — | — | Names of the people, in order; the first `people` are shown. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
