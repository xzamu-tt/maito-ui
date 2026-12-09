# Tunnel Render

An image window for React that builds its picture in voxel passes flying in from a vanishing point, for AI image generation and progressive loading.

[Live demo](https://maito.dev/components/tunnel-render) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tunnel-render.json
```

By hand: copy this folder to `components/maito/tunnel-render/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TunnelRender } from "@/components/maito/tunnel-render/TunnelRender";

<TunnelRender />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `aspect` | Aspect | `TunnelRenderAspect` | `"4-3"` | "1-1", "4-3", "16-9" | Shape of the image window. One of: 1-1, 4-3, 16-9. |
| `size` | Size | `"default" \| "mini"` | `"default"` | "default", "mini" | Full window, or a 120px thumbnail. One of: default, mini. |
| `pause` | Pass pause | `number` | `420` | 0–1500 ms | Wait between passes. From 0 ms to 1500 ms. |
| `key` | — | `Key` | — | — |  |
| `label` | — | `string` | `"Image"` | — |  |
| `onDone` | — | `() => void` | — | — |  |
| `passes` | — | `number[]` | — | — |  |
| `ref` | — | `RefObject<TunnelRenderHandle \| null> \| ((inst...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `seed` | — | `number` | `1` | — |  |
| `src` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
