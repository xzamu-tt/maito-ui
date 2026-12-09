# Low Tide Sidebar

A collapsible React sidebar: labels leave in a stagger, the surface pulls back to an icon rail and the active pill folds into a circle.

[Live demo](https://maito.dev/components/low-tide-sidebar) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/low-tide-sidebar.json
```

By hand: copy this folder to `components/maito/low-tide-sidebar/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LowTideSidebar } from "@/components/maito/low-tide-sidebar/LowTideSidebar";

<LowTideSidebar />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `collapsed` | Folded | `boolean` | `false` | true / false | Show only the icon rail. True or false. |
| `defaultActive` | Active | `string` | `"home"` | "home", "projects", "messages", "calendar", "settings" | The page the pill marks. One of: home, projects, messages, calendar, settings. |
| `active` | — | `string` | — | — |  |
| `className` | — | `string` | — | — |  |
| `defaultCollapsed` | — | `boolean` | `false` | — |  |
| `items` | — | `LowTideItem[]` | — | — |  |
| `label` | — | `string` | `"Main"` | — |  |
| `onCollapsedChange` | — | `(collapsed: boolean) => void` | — | — |  |
| `onSelect` | — | `(id: string) => void` | — | — |  |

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
