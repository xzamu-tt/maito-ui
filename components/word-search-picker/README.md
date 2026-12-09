# Word-Search Picker

A React picker laid out as a word-search grid, where tracing a word draws a ring around it to choose it.

[Live demo](https://maito.dev/components/word-search-picker) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/word-search-picker.json
```

By hand: copy this folder to `components/maito/word-search-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WordSearchPicker } from "@/components/maito/word-search-picker/WordSearchPicker";

<WordSearchPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Mode | `"single" \| "multi"` | `"multi"` | "multi", "single" | Keep many choices or only one. One of: multi, single. |
| `cols` | Columns | `number` | `10` | 8–14 | Letters per row, word plus noise. From 8 to 14. |
| `options` | Options | `string` | `"Mexico, Malta, Morocco, Norway, Peru, Portugal, Japan, Kenya"` | up to 120 characters | Comma-separated words, up to ten. Up to 120 characters. |
| `label` | Label | `string` | `"Countries"` | up to 32 characters | Name of the list for screen readers. Up to 32 characters. |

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
