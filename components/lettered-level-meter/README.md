# Lettered Level Meter

A record button for React where the word is the level meter: each letter fills from the baseline as its frequency band gets louder.

[Live demo](https://maito.dev/components/lettered-level-meter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/lettered-level-meter.json
```

By hand: copy this folder to `components/maito/lettered-level-meter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LetteredLevelMeter } from "@/components/maito/lettered-level-meter/LetteredLevelMeter";

<LetteredLevelMeter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `word` | Word | `string` | `"VOICE NOTE"` | up to 10 characters | The title that works as the meter. One band per letter. Up to 10 characters. |
| `gain` | Gain | `number` | `1` | 0.5–1.5 | Input boost. Higher gain fills the letters more. From 0.5 to 1.5. |
| `limit` | Time limit | `number` | `60` | 15–120 | Longest take in seconds. The meter stops by itself. From 15 to 120. |
| `microphone` | Microphone | `boolean` | `false` | true / false | Listen to the real microphone instead of the simulated voice. True or false. |
| `onStop` | — | `(take: LetteredTake) => void` | — | — |  |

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
