# Relay Grid Loader

A progress grid for React where a pulse runs a wire between square nodes, and each node it reaches dips, flashes and stays lit.

[Live demo](https://maito.dev/components/relay-grid-loader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/relay-grid-loader.json
```

By hand: copy this folder to `components/maito/relay-grid-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RelayGridLoader } from "@/components/maito/relay-grid-loader/RelayGridLoader";

<RelayGridLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"inline" \| "large" \| "default"` | `"default"` | "default", "large", "inline" | A 3×3 grid, a 4×4 grid, or a single row next to text. One of: default, large, inline. |
| `value` | Progress | `number` | `33` | 0–100 % | 0 to 100. The pulse runs to the matching node and the nodes behind it stay lit. From 0% to 100%. |
| `status` | Status | `"error" \| "running"` | `"running"` | "running", "error" | Error hides the pulse and marks the next node. One of: running, error. |
| `label` | — | `string` | `"Loading"` | — |  |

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
