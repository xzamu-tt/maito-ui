# Rule Callout

A tick slider for React that enforces a limit: pull the value past the rule and it stretches, then springs back to the limit.

[Live demo](https://maito.dev/components/rule-callout) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/rule-callout.json
```

By hand: copy this folder to `components/maito/rule-callout/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RuleCallout } from "@/components/maito/rule-callout/RuleCallout";

<RuleCallout />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `scene` | Rule | `RuleCalloutScene` | `"file"` | "file", "spend", "pass" | Maximum upload size, maximum expense or minimum password length. One of: file, spend, pass. |
| `level` | Ticks asked | `number` | `31` | 0–40 | Asks for this many ticks; past the limit the value overshoots and returns to it. From 0 to 40. |
| `className` | — | `string` | — | — |  |
| `scenes` | — | `Record<RuleCalloutScene, RuleCalloutRule>` | — | — | The rule behind each scene: label, unit, tick count, value per tick, limit tick and side. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
