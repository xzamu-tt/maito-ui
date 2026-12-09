# Ink Seep Loader

A multistep loader for React where ink seeps through a three by three grid of drops, then the drops pull into one seal with a tick.

[Live demo](https://maito.dev/components/ink-seep-loader) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ink-seep-loader.json
```

By hand: copy this folder to `components/maito/ink-seep-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { InkSeepLoader } from "@/components/maito/ink-seep-loader/InkSeepLoader";

<InkSeepLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `InkSeepSize` | `"card"` | "inline", "card", "large" | Small, medium or large. One of: inline, card, large. |
| `step` | Step | `number` | `2` | 0–4 | Index of the current step, starting at 0. From 0 to 4. |
| `status` | Status | `InkSeepStatus` | `"run"` | "run", "done", "fail" | Running, finished or failed. One of: run, done, fail. |
| `className` | — | `string` | — | — |  |
| `error` | — | `string` | `"The job failed"` | — | Read out when the job fails. |
| `steps` | — | `string[]` | — | — | One short verb per step, read out to screen readers. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
