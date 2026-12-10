# Section Rail

A segmented slider for React that splits a guide or video into sections sized by length, with a thumb that follows the drag and springs to rest.

[Live demo](https://maito.dev/components/section-rail) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/section-rail.json
```

By hand: copy this folder to `components/maito/section-rail/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SectionRail } from "@/components/maito/section-rail/SectionRail";

<SectionRail />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Sections | `SectionRailMode` | `"read"` | "read", "watch" | Section set of a reading guide or of a video workshop. One of: read, watch. |
| `position` | Minutes done | `number` | `7` | 0–17 | Moves the thumb to this minute; it springs there. From 0 to 17. |
| `className` | — | `string` | — | — |  |
| `sets` | — | `Record<SectionRailMode, SectionRailSection[]>` | — | — | The sections behind each mode, as [name, minutes] pairs. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
