# Asterisk Permissions

An access-level button for React whose seal gains arms with each press: a dot for none, a bar to view, a cross to edit, an asterisk to admin.

[Live demo](https://maito.dev/components/asterisk-permissions) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/asterisk-permissions.json
```

By hand: copy this folder to `components/maito/asterisk-permissions/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AsteriskPermissions } from "@/components/maito/asterisk-permissions/AsteriskPermissions";

<AsteriskPermissions />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `className` | — | `string` | — | — |  |
| `defaultLevel` | — | `AccessLevel` | `1` | — |  |
| `key` | — | `Key` | — | — |  |
| `label` | — | `string` | `"Access"` | — | What the level applies to; used as the accessible name. |
| `onChange` | — | `(level: AccessLevel) => void` | — | — |  |
| `ref` | — | `RefObject<AsteriskPermissionsHandle \| null> \|...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
