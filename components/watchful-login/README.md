# Watchful Login

A password field for React with a pair of eyes that shut while you type and open to follow the caret when you show the password.

[Live demo](https://maito.dev/components/watchful-login) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/watchful-login.json
```

By hand: copy this folder to `components/maito/watchful-login/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WatchfulLogin } from "@/components/maito/watchful-login/WatchfulLogin";

<WatchfulLogin />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `reveal` | Reveal button | `boolean` | `true` | true / false | The eyes work as the button that shows the password. True or false. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
