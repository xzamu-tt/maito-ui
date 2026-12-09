# Mascot Stage

A mascot button for React whose eyes follow the pointer and that crouches, hops and winks when pressed.

[Live demo](https://maito.dev/components/mascot-stage) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/mascot-stage.json
```

By hand: copy this folder to `components/maito/mascot-stage/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MascotStage } from "@/components/maito/mascot-stage/MascotStage";

<MascotStage />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `number` | `120` | 64–200 | Width of the mascot in pixels. From 64 to 200. |
| `label` | Label | `string` | `"Mascot"` | up to 24 characters | Accessible name of the button. Up to 24 characters. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
