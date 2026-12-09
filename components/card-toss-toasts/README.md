# Card Toss Toasts

Toast notifications for React that are tossed onto a tilted pile and fly away with a flick.

[Live demo](https://maito.dev/components/card-toss-toasts) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/card-toss-toasts.json
```

By hand: copy this folder to `components/maito/card-toss-toasts/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CardTossToasts } from "@/components/maito/card-toss-toasts/CardTossToasts";

<CardTossToasts />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `placement` | Placement | `"end" \| "center"` | `"end"` | "end", "center" | Bottom corner or bottom center. One of: end, center. |
| `duration` | Duration | `number` | `5000` | 2000–10000 ms | Time before a toast leaves on its own. From 2000 ms to 10000 ms. |
| `max` | Pile | `number` | `4` | 1–4 | Cards shown in the pile. From 1 to 4. |
| `ariaLabel` | — | `string` | `"Notifications"` | — |  |
| `className` | — | `string` | — | — |  |
| `fixed` | — | `boolean` | `false` | — | Pin to the viewport instead of the nearest positioned parent. |
| `initial` | — | `CardToast[]` | — | — | Toasts thrown one by one when the component mounts. |
| `key` | — | `Key` | — | — |  |
| `onDismiss` | — | `(id: string) => void` | — | — |  |
| `ref` | — | `RefObject<CardTossToastsHandle \| null> \| ((in...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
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
