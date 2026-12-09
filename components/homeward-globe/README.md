# Homeward Globe

A draggable dot globe for React where every city sends an arc to one home city, and clicking another city moves home there.

[Live demo](https://maito.dev/components/homeward-globe) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/homeward-globe.json
```

By hand: copy this folder to `components/maito/homeward-globe/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HomewardGlobe } from "@/components/maito/homeward-globe/HomewardGlobe";

<HomewardGlobe />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `home` | Home | `string` | `"mex"` | "mex", "lis", "nyc", "lon" | City every arc returns to. One of: mex, lis, nyc, lon. |
| `cities` | — | `HomewardCity[]` | — | — |  |
| `className` | — | `string` | — | — |  |
| `onHomeChange` | — | `(id: string) => void` | — | — |  |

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
