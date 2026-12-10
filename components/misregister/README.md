# Misregister

A number for React that hides its earlier value underneath; drag it sideways and the old value slides out like a print pulled out of register.

[Live demo](https://maito.dev/components/misregister) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/misregister.json
```

By hand: copy this folder to `components/maito/misregister/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { Misregister } from "@/components/maito/misregister/Misregister";

<Misregister />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `base` | Compare | `MisregisterBase` | `"month"` | "month", "year" | The earlier version to compare against. One of: month, year. |
| `separated` | Separated | `boolean` | `false` | true / false | Start with the two passes pulled apart. True or false. |
| `className` | — | `string` | — | — |  |
| `earlier` | — | `Record<MisregisterBase, number>` | — | — | The earlier value for each base. |
| `label` | — | `string` | `"Attendees"` | — | Label above the number. |
| `value` | — | `number` | — | — | The current value. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
