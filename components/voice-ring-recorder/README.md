# Voice Ring Recorder

A round record button for React whose ring draws the voice as a line and snaps shut into a closed gradient ring when you stop.

[Live demo](https://maito.dev/components/voice-ring-recorder) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/voice-ring-recorder.json
```

By hand: copy this folder to `components/maito/voice-ring-recorder/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VoiceRingRecorder } from "@/components/maito/voice-ring-recorder/VoiceRingRecorder";

<VoiceRingRecorder />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Mode | `"tap" \| "hold"` | `"tap"` | "tap", "hold" | Tap to start and stop, or hold the button to record. One of: tap, hold. |
| `limit` | Time limit | `number` | `30` | 15–120 | Longest recording in seconds. Applies to the next one. From 15 to 120. |
| `onSend` | — | `(seconds: number) => void` | — | — | Called when a recording finishes, with its length in seconds. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
