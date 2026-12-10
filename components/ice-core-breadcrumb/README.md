# Trail Breadcrumb

A breadcrumb for React where an accent pill travels to the level you pick and the rest of the trail dims in a short stagger.

[Live demo](https://maito.dev/components/ice-core-breadcrumb) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ice-core-breadcrumb.json
```

By hand: copy this folder to `components/maito/ice-core-breadcrumb/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { IceCoreBreadcrumb } from "@/components/maito/ice-core-breadcrumb/IceCoreBreadcrumb";

<IceCoreBreadcrumb />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `up` | Up | `number` | `0` | counter, +1 per press | Goes up one level. A counter. Each increase runs the action once. |
| `down` | Down | `number` | `0` | counter, +1 per press | Goes down one level. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `trail` | — | `string[]` | — | — | Levels of the path, from the top level to the deepest. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
