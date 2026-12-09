# Sunray Availability

A radial hour picker for React: twelve rays around a dial, each one pulled out to mark a free hour, with a count that rolls in the centre.

[Live demo](https://maito.dev/components/sunray-availability) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/sunray-availability.json
```

By hand: copy this folder to `components/maito/sunray-availability/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SunrayAvailability } from "@/components/maito/sunray-availability/SunrayAvailability";

<SunrayAvailability />
```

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
