# Moire Filter

Filter pills for React where turning one on sweeps two overlapping patterns across it until the moire fringes settle.

[Live demo](https://maito.dev/components/moire-filter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/moire-filter.json
```

By hand: copy this folder to `components/maito/moire-filter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MoireFilter } from "@/components/maito/moire-filter/MoireFilter";

<MoireFilter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `active` | Start | `MoireStart` | `"caps-under"` | "none", "caps", "caps-under", "all" | Which filters start switched on. One of: none, caps, caps-under, all. |
| `density` | Density | `MoireDensity` | `"medium"` | "fine", "medium", "bold" | Pitch of the moire pattern inside an active pill. One of: fine, medium, bold. |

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
