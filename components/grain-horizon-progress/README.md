# Horizon Progress

A progress card for React where a purple horizon springs down the card and the label and percentage turn white where it covers them.

[Live demo](https://maito.dev/components/grain-horizon-progress) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/grain-horizon-progress.json
```

By hand: copy this folder to `components/maito/grain-horizon-progress/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GrainHorizonProgress } from "@/components/maito/grain-horizon-progress/GrainHorizonProgress";

<GrainHorizonProgress />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Progress | `number` | `18` | 0–100 | Progress from 0 to 100. From 0 to 100. |
| `status` | Status | `Status` | `"run"` | "run", "paused", "error" | Running, paused or failed. One of: run, paused, error. |
| `label` | Label | `string` | `"Uploading"` | up to 14 characters | Label while running. Up to 14 characters. |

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
