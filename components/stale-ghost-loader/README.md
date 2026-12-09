# Stale Ghost Loader

A stale-while-revalidate number for React: press it and each digit flattens into a lilac bar, then the fresh digits spring back in.

[Live demo](https://maito.dev/components/stale-ghost-loader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/stale-ghost-loader.json
```

By hand: copy this folder to `components/maito/stale-ghost-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StaleGhostLoader } from "@/components/maito/stale-ghost-loader/StaleGhostLoader";

<StaleGhostLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `refresh` | Refresh | `number` | `0` | counter, +1 per press | Fetch a fresh value and watch it land. A counter. Each increase runs the action once. |
| `fail` | Fail | `boolean` | `false` | true / false | Make every refresh fail so the stale value stays. True or false. |
| `latency` | Latency | `number` | `1400` | 300–4000 | How long a refresh takes, in milliseconds. From 300 to 4000. |
| `label` | Label | `string` | `"Inventory"` | up to 20 characters | Short label above the value. Up to 20 characters. |
| `className` | — | `string` | — | — |  |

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
