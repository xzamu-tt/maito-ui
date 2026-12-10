# Handshake Loader

A three-stage progress line for React whose dots spring in as the line reaches them, ending accepted or declined.

[Live demo](https://maito.dev/components/handshake-loader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/handshake-loader.json
```

By hand: copy this folder to `components/maito/handshake-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HandshakeLoader } from "@/components/maito/handshake-loader/HandshakeLoader";

<HandshakeLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `stage` | Stage | `number` | `2` | 1–3 | Stage reached while waiting: sent, received or replying. From 1 to 3. |
| `outcome` | Outcome | `HandshakeOutcome` | `"waiting"` | "waiting", "accepted", "rejected" | How the wait ends, or keep waiting. One of: waiting, accepted, rejected. |
| `restart` | Restart | `number` | `0` | counter, +1 per press | Starts a new wait from the first stage. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onStageChange` | — | `(stage: number) => void` | — | — | Called when a stage dot is pressed. |
| `stages` | — | `string[]` | — | — | Names of the three stages, in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
