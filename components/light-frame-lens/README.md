# Light Frame Lens

A date range selector for React: a white frame slides over blurred data threads and pulls the days inside it into sharp focus.

[Live demo](https://maito.dev/components/light-frame-lens) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/light-frame-lens.json
```

By hand: copy this folder to `components/maito/light-frame-lens/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LightFrameLens } from "@/components/maito/light-frame-lens/LightFrameLens";

<LightFrameLens />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `period` | Period | `"14" \| "30" \| "90"` | `"30"` | "14", "30", "90" | How many days of data the threads cover. One of: 14, 30, 90. |
| `series` | Series | `number` | `3` | 1–4 | How many threads to draw. From 1 to 4. |
| `lens` | Lens width | `number` | `30` | 10–60 % | Starting width of the frame. From 10% to 60%. |
| `dots` | Dots | `boolean` | `true` | true / false | A dot for each day inside the frame. True or false. |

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
