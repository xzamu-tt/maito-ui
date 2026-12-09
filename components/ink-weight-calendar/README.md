# Ink Weight Calendar

A month grid for React where each day's number is heavier the busier the day is, and one ring travels to the day you pick.

[Live demo](https://maito.dev/components/ink-weight-calendar) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ink-weight-calendar.json
```

By hand: copy this folder to `components/maito/ink-weight-calendar/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { InkWeightCalendar } from "@/components/maito/ink-weight-calendar/InkWeightCalendar";

<InkWeightCalendar />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `fullAt` | Full day | `number` | `300` | 60–600 | Busy minutes that reach the heaviest weight. From 60 to 600. |
| `ariaLabel` | — | `string` | `"Calendar"` | — |  |
| `className` | — | `string` | — | — |  |
| `defaultMonth` | — | `Date` | — | — | First month shown. |
| `events` | — | `InkEvent[]` | — | — |  |
| `key` | — | `Key` | — | — |  |
| `locale` | — | `string` | `"en-US"` | — |  |
| `onChange` | — | `(date: Date \| null) => void` | — | — |  |
| `onMonthChange` | — | `(month: Date) => void` | — | — |  |
| `ref` | — | `RefObject<InkWeightCalendarHandle \| null> \| (...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `style` | — | `CSSProperties` | — | — |  |
| `weekStartsOn` | — | `0 \| 1` | `1` | — |  |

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
