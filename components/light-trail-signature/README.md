# Light Trail Signature

A signature pad for React where each stroke arrives as a purple trail of light that settles into ink, and undo flies the last stroke into its button.

[Live demo](https://maito.dev/components/light-trail-signature) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/light-trail-signature.json
```

By hand: copy this folder to `components/maito/light-trail-signature/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LightTrailSignature } from "@/components/maito/light-trail-signature/LightTrailSignature";

<LightTrailSignature />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "default"` | `"default"` | "default", "compact" | Regular pad, or a 120px pad for mobile forms. One of: default, compact. |
| `label` | Label | `string` | `"Signature"` | up to 24 characters | Text under the signing line and the name of the pad. Up to 24 characters. |
| `key` | — | `Key` | — | — |  |
| `onChange` | — | `(strokes: number) => void` | — | — |  |
| `ref` | — | `RefObject<LightTrailSignatureHandle \| null> \|...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |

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
