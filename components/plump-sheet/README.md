# Plump Sheet

A bottom sheet for React that behaves like a soft object: it follows your finger, keeps its momentum when you catch it mid-flight and lands with a short squash.

[Live demo](https://maito.dev/components/plump-sheet) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/plump-sheet.json
```

By hand: copy this folder to `components/maito/plump-sheet/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PlumpSheet } from "@/components/maito/plump-sheet/PlumpSheet";

<PlumpSheet />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `snap` | Height | `PlumpSheetSnap` | `"half"` | "closed", "peek", "half", "full" | Where the sheet rests. One of: closed, peek, half, full. |
| `children` | — | `string \| number \| bigint \| boolean \| ReactEle...` | — | — |  |
| `className` | — | `string` | — | — |  |
| `defaultSnap` | — | `PlumpSheetSnap` | `"half"` | — |  |
| `key` | — | `Key` | — | — |  |
| `onSnapChange` | — | `(snap: PlumpSheetSnap) => void` | — | — |  |
| `peekHeight` | — | `number` | `96` | — | Height of the peek point, in px. |
| `ref` | — | `RefObject<HTMLDivElement \| null> \| ((instance...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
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
