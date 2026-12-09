# Spotlight Handoff

A React switch for shared agent and human work: one aurora light sits under whoever is in control, and you drag or tap it to hand over.

[Live demo](https://maito.dev/components/spotlight-handoff) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/spotlight-handoff.json
```

By hand: copy this folder to `components/maito/spotlight-handoff/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SpotlightHandoff } from "@/components/maito/spotlight-handoff/SpotlightHandoff";

<SpotlightHandoff />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `defaultOwner` | Control | `SpotlightOwner` | `"agent"` | "agent", "human" | Who holds the light at start. One of: agent, human. |
| `agentName` | Agent label | `string` | `"Agent"` | up to 8 characters | Text on the agent seat. Up to 8 characters. |
| `humanName` | Person label | `string` | `"You"` | up to 8 characters | Text on the person seat. Up to 8 characters. |
| `className` | — | `string` | — | — |  |
| `onOwnerChange` | — | `(owner: SpotlightOwner) => void` | — | — | Called when control is handed over. |
| `owner` | — | `SpotlightOwner` | — | — | Who is in control. Leave empty to let the component keep it. |
| `style` | — | `CSSProperties` | — | — |  |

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
