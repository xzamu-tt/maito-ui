# Curl Scale

A two-option vote for React drawn as one mustache whose two curls grow and shrink with each side's share.

[Live demo](https://maito.dev/components/curl-scale) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/curl-scale.json
```

By hand: copy this folder to `components/maito/curl-scale/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CurlScale } from "@/components/maito/curl-scale/CurlScale";

<CurlScale />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `votesA` | Left votes | `number` | `412` | 0–1000 | Votes for the left option. From 0 to 1000. |
| `votesB` | Right votes | `number` | `676` | 0–1000 | Votes for the right option. From 0 to 1000. |
| `labelA` | Left label | `string` | `"Monthly"` | up to 14 characters | Name of the left option. Up to 14 characters. |
| `labelB` | Right label | `string` | `"Annual"` | up to 14 characters | Name of the right option. Up to 14 characters. |
| `className` | — | `string` | — | — |  |
| `onVote` | — | `(side: "a" \| "b" \| null) => void` | — | — | Called with the side the visitor picked, or null when they take the vote back. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
