# Relevance Iris

A command search for React where results orbit a pupil by relevance, and a clear best match falls in and lights an aurora ring.

[Live demo](https://maito.dev/components/relevance-iris) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/relevance-iris.json
```

By hand: copy this folder to `components/maito/relevance-iris/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RelevanceIris } from "@/components/maito/relevance-iris/RelevanceIris";

<RelevanceIris />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `query` | Query | `string` | `""` | up to 24 characters | Text typed into the search field. Up to 24 characters. |
| `labels` | Names | `number` | `3` | 0–5 | How many results near the pupil show their name. From 0 to 5. |
| `clarity` | Clarity | `number` | `1.6` | 1.2–3 | How far the best result must lead to fall into the pupil. From 1.2 to 3. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Clear the query and bring the dots in again. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Command search"` | — |  |
| `className` | — | `string` | — | — |  |
| `commands` | — | `IrisCommand[]` | — | — |  |
| `onRun` | — | `(id: string) => void` | — | — | Called with the id of the command that runs. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
