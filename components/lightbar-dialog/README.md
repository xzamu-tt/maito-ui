# Lightbar Dialog

A modal dialog for React whose trigger carries a small light bar that travels out of the button and becomes the dialog's top edge.

[Live demo](https://maito.dev/components/lightbar-dialog) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/lightbar-dialog.json
```

By hand: copy this folder to `components/maito/lightbar-dialog/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LightbarDialog } from "@/components/maito/lightbar-dialog/LightbarDialog";

<LightbarDialog />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Publish"` | up to 24 characters | Text on the trigger button. Up to 24 characters. |
| `openDialog` | Open dialog | `number` | `0` | counter, +1 per press | Opens the dialog without pressing the trigger. A counter. Each increase runs the action once. |
| `children` | — | `string \| number \| bigint \| boolean \| ReactEle...` | — | — | Dialog content, between the title and the actions. |
| `className` | — | `string` | — | — |  |
| `defaultOpen` | — | `boolean` | `false` | — |  |
| `onOpenChange` | — | `(open: boolean) => void` | — | — |  |
| `onPrimary` | — | `() => void` | — | — | Called when the primary action is pressed, right before the dialog closes. |
| `open` | — | `boolean` | — | — |  |
| `primaryLabel` | — | `string` | `"Publish"` | — |  |
| `secondaryLabel` | — | `string` | `"Cancel"` | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `title` | — | `string` | `"Publish changes?"` | — |  |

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
