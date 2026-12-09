# Redaction Veil

A secret pill for React that hides a key or a balance under dark blocks; press it to lift the veil in a wave, or drag to scratch blocks away.

[Live demo](https://maito.dev/components/redaction-veil) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/redaction-veil.json
```

By hand: copy this folder to `components/maito/redaction-veil/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RedactionVeil } from "@/components/maito/redaction-veil/RedactionVeil";

<RedactionVeil />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Variant | `"balance" \| "key"` | `"key"` | "key", "balance" | A one-line key or a large balance. One of: key, balance. |
| `value` | Value | `string` | `""` | up to 32 characters | The hidden text. Empty uses a sample. Up to 32 characters. |
| `label` | Label | `string` | `""` | up to 24 characters | Name read by screen readers. Empty uses a sample. Up to 24 characters. |
| `seconds` | Timer | `number` | `8` | 2–20 | Seconds the value stays visible. From 2 to 20. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
