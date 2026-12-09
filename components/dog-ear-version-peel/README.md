# Dog-Ear Version Peel

A page with a dog-eared corner for React: drag the corner to fold the page back and peel to the previous version.

[Live demo](https://maito.dev/components/dog-ear-version-peel) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/dog-ear-version-peel.json
```

By hand: copy this folder to `components/maito/dog-ear-version-peel/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DogEarVersionPeel } from "@/components/maito/dog-ear-version-peel/DogEarVersionPeel";

<DogEarVersionPeel />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `older` | Older | `number` | `0` | counter, +1 per press | Peels to the previous version. A counter. Each increase runs the action once. |
| `newer` | Newer | `number` | `0` | counter, +1 per press | Lays the newer version back on top. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
