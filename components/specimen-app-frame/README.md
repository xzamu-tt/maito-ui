# Access Thread

An access switch for React: a thread ties a label to a round node, and pressing cuts it loose or ties it again.

[Live demo](https://maito.dev/components/specimen-app-frame) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/specimen-app-frame.json
```

By hand: copy this folder to `components/maito/specimen-app-frame/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SpecimenAppFrame } from "@/components/maito/specimen-app-frame/SpecimenAppFrame";

<SpecimenAppFrame />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `title` | Title | `string` | `"Calendar"` | up to 20 characters | What the thread gives access to. Up to 20 characters. |
| `revoke` | Revoke | `number` | `0` | counter, +1 per press | Cuts the thread. A counter. Each increase runs the action once. |
| `grant` | Grant | `number` | `0` | counter, +1 per press | Ties the thread again. A counter. Each increase runs the action once. |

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
