# Perched Permission

A permission pill for React: a small sheet perches under it to ask, then folds back into the pill, which keeps the answer.

[Live demo](https://maito.dev/components/perched-permission) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/perched-permission.json
```

By hand: copy this folder to `components/maito/perched-permission/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PerchedPermission } from "@/components/maito/perched-permission/PerchedPermission";

<PerchedPermission />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `blocked` | Blocked | `boolean` | `false` | true / false | The system already blocked the permission. True or false. |
| `resource` | Resource | `string` | `"Camera"` | up to 12 characters | Name shown on the pill and the sheet. Up to 12 characters. |
| `reason` | Reason | `string` | `"Scan receipts without typing them."` | up to 48 characters | One short line on why it is needed. Up to 48 characters. |
| `allowLabel` | — | `string` | `"Allow"` | — |  |
| `className` | — | `string` | — | — |  |
| `dismissLabel` | — | `string` | `"Not now"` | — |  |
| `key` | — | `Key` | — | — |  |
| `onAllow` | — | `() => boolean \| void \| Promise<boolean \| void>` | — | — | Runs on Allow. Return false (or resolve false) when the system refuses. |
| `onStatusChange` | — | `(status: PermissionStatus) => void` | — | — |  |
| `ref` | — | `RefObject<PerchedPermissionHandle \| null> \| (...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `style` | — | `CSSProperties` | — | — |  |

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
