# Activity Thread

An activity timeline for React where every event is one stitch on a thread, and a lens spreads the stitches under the pointer to read their time.

[Live demo](https://maito.dev/components/activity-thread) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/activity-thread.json
```

By hand: copy this folder to `components/maito/activity-thread/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ActivityThread } from "@/components/maito/activity-thread/ActivityThread";

<ActivityThread />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `groups` | Bursts | `number` | `6` | 3–10 | How many bursts of activity the thread holds. From 3 to 10. |
| `seed` | Data | `number` | `3` | 1–12 | Picks another simulated history. From 1 to 12. |
| `lens` | Lens | `boolean` | `true` | true / false | Spread the stitches under the pointer. True or false. |
| `ping` | New event | `number` | `0` | counter, +1 per press | Drop a new event onto the top of the thread. A counter. Each increase runs the action once. |
| `data` | — | `ActivityGroup[]` | — | — | Your own groups. Replaces the simulated data. |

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
