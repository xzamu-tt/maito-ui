# Setup Ring

A setup checklist for React drawn as one segmented ring: press a segment to mark its step done and the count in the centre rolls.

[Live demo](https://maito.dev/components/annotated-setup-ring) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/annotated-setup-ring.json
```

By hand: copy this folder to `components/maito/annotated-setup-ring/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AnnotatedSetupRing } from "@/components/maito/annotated-setup-ring/AnnotatedSetupRing";

<AnnotatedSetupRing />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `className` | — | `string` | — | — |  |
| `label` | — | `string` | `"Setup progress"` | — | Accessible name of the ring. |
| `onStepSelect` | — | `(id: string) => void` | — | — | Called with the step id when a segment is toggled. |
| `steps` | — | `SetupStep[]` | — | — |  |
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
