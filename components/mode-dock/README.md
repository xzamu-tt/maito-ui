# Mode Dock

A mode switcher for React: a dock of three icon buttons where the active one pours out into a gradient pill showing its name.

[Live demo](https://maito.dev/components/mode-dock) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/mode-dock.json
```

By hand: copy this folder to `components/maito/mode-dock/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ModeDock } from "@/components/maito/mode-dock/ModeDock";

<ModeDock />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `active` | Mode | `number` | `1` | 1–3 | Active mode: 1 reads, 2 listens, 3 watches. From 1 to 3. |
| `ariaLabel` | — | `string` | `"Content format"` | — |  |
| `className` | — | `string` | — | — |  |
| `modes` | — | `ModeDockMode[]` | — | — | The modes in the dock. Ids read, listen and watch get a built-in icon; pass `icon` for others. |
| `onModeChange` | — | `(mode: string) => void` | — | — | Called with the mode id when the active mode changes. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
