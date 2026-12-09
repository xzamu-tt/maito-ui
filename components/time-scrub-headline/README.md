# Time Scrub Headline

A big period number for React that you drag sideways to scrub through twelve years or quarters, with rolling digits and a spring thumb.

[Live demo](https://maito.dev/components/time-scrub-headline) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/time-scrub-headline.json
```

By hand: copy this folder to `components/maito/time-scrub-headline/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TimeScrubHeadline } from "@/components/maito/time-scrub-headline/TimeScrubHeadline";

<TimeScrubHeadline />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `scale` | Scale | `TimeScrubScale` | `"years"` | "years", "quarters" | Whether the twelve periods are years or quarters. One of: years, quarters. |
| `period` | Period | `number` | `9` | 1–12 | Selected period, from the oldest (1) to the latest (12). From 1 to 12. |
| `className` | — | `string` | — | — |  |
| `onPeriodChange` | — | `(detail: PeriodChange) => void` | — | — | Called while the period changes; `committed` is true once the choice settles. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
