# Omakase Branch Tree

A plan tree for React where each branch is a pill with a certainty gauge, and choosing one clears its siblings and drops its next steps in below.

[Live demo](https://maito.dev/components/omakase-branch-tree) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/omakase-branch-tree.json
```

By hand: copy this folder to `components/maito/omakase-branch-tree/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { OmakaseBranchTree } from "@/components/maito/omakase-branch-tree/OmakaseBranchTree";

<OmakaseBranchTree />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "regular"` | `"regular"` | "regular", "compact" | Regular or compact pills. One of: regular, compact. |
| `branches` | — | `PlanBranch[]` | — | — |  |
| `className` | — | `string` | — | — |  |
| `defaultPath` | — | `string[]` | — | — | Ids chosen from the top level down. |
| `key` | — | `Key` | — | — |  |
| `onChoose` | — | `(path: string[]) => void` | — | — |  |
| `ref` | — | `RefObject<HTMLDivElement \| null> \| ((instance...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `style` | — | `CSSProperties` | — | — |  |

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
