# Shadowbox Card

A toggle card for React: a flat pane floats in a 3D wireframe box, tilts with the pointer and springs out of the box when selected.

[Live demo](https://maito.dev/components/shadowbox-card) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/shadowbox-card.json
```

By hand: copy this folder to `components/maito/shadowbox-card/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ShadowboxCard } from "@/components/maito/shadowbox-card/ShadowboxCard";

<ShadowboxCard />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `title` | Title | `string` | `"Analytics"` | up to 24 characters | Label on the pane. Up to 24 characters. |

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
