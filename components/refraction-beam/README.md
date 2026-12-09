# Refraction Beam

A total in a pill for React whose beam splits into a fan of bands, one per category, each as thick as its share.

[Live demo](https://maito.dev/components/refraction-beam) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/refraction-beam.json
```

By hand: copy this folder to `components/maito/refraction-beam/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RefractionBeam } from "@/components/maito/refraction-beam/RefractionBeam";

<RefractionBeam />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `preset` | Data | `"inbox" \| "storage"` | `"inbox"` | "inbox", "storage" | Which sample data to show. One of: inbox, storage. |
| `spread` | Spread | `number` | `62` | 30–90 | How wide the bands fan out, in degrees. From 30 to 90. |
| `open` | Open | `boolean` | `false` | true / false | Starts with the bands fanned out. True or false. |
| `className` | — | `string` | — | — |  |
| `items` | — | `BeamItem[]` | — | — | Your own categories; replaces the preset. |
| `unit` | — | `string` | — | — | Unit after the numbers, like GB. |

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
