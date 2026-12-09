# Heat Ring Phone Field

A phone input for React framed by a ring of dots that fills as you type and sweeps to an aurora when the number is complete.

[Live demo](https://maito.dev/components/heat-ring-phone-field) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/heat-ring-phone-field.json
```

By hand: copy this folder to `components/maito/heat-ring-phone-field/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HeatRingPhoneField } from "@/components/maito/heat-ring-phone-field/HeatRingPhoneField";

<HeatRingPhoneField />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `HeatRingPhoneFieldSize` | `"regular"` | "compact", "regular", "large" | Compact, regular or large field. One of: compact, regular, large. |
| `defaultCountry` | Country | `string` | `"MX"` | "MX", "US", "ES", "BR", "GB" | Country it starts with. One of: MX, US, ES, BR, GB. |
| `disabled` | Disabled | `boolean` | `false` | true / false | Dims the field. True or false. |
| `className` | — | `string` | — | — |  |
| `countries` | — | `PhoneCountry[]` | — | — |  |
| `defaultValue` | — | `string` | `""` | — | National digits, or a full number with "+" and country code. |
| `label` | — | `string` | `"Phone number"` | — |  |
| `onChange` | — | `(value: PhoneValue) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `value` | — | `string` | — | — | Controlled value, same format as defaultValue. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
