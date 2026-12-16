# Migrating @junipero/core from v3 to v4

Most of `@junipero/core` is unchanged. The breaking change is the color palette, which follows the new Junipero v4 design.

## `COLORS` was replaced

v3's named brand colors (`velvet`, `lime`, `grapefruit`, `sunglow`…) with their `hover` / `active` / `disabled` / `background` shades are gone. `COLORS` now holds the v4 palette as numbered scales:

| Group | Keys |
| --- | --- |
| `neutral` | `0`, `50`, `100`, `120`, `150`, `200`, `300`, `350`, `400`, `500`, `600`, `650`, `700`, `720`, `750`, `800`, `850`, `900`, `925`, `950`, `1000` |
| `green`, `amber`, `blue` | `50`, `200`, `400`, `700`, `800`, `950` |
| `red` | `50`, `200`, `400`, `700`, `750`, `800`, `950` |
| `prism` | `pink`, `violet`, `blue`, `cyan`, `green`, `orange` |
| `tile` | `dark`, `light` |
| `alpha` | `black-70`, `black-40`, `shadow-dark`, `shadow-light` |

```ts
// v3
COLORS.velvet.DEFAULT;
COLORS.grapefruit.hover;
COLORS.onyx;

// v4
COLORS.neutral[950];
COLORS.red[700];
COLORS.prism.violet;
```

Most of the time you want a role rather than a raw color. Use the new `THEME_COLORS` instead (see below). These are the closest equivalents:

| v3 | v4 theme color |
| --- | --- |
| `velvet` | `primary` (the primary color is now neutral: white in dark mode, near-black in light mode) |
| `lime` | `success`, `success-subtle`, `success-border` |
| `grapefruit` | `danger`, `danger-subtle`, `danger-border` (or `destructive` for buttons) |
| `sunglow` | `warning`, `warning-subtle`, `warning-border` |
| `onyx`, `tundora` | `foreground` |
| `slate`, `nevada` | `muted-foreground` |
| `mischka` | `border` |
| `seashell`, `alabaster`, `concrete` | `background`, `card`, `muted` |
| `gondola` and every `dark-*` color | the same roles in `THEME_COLORS.dark` |

There is no direct replacement for v3's `hover`, `active`, `disabled` and `background` shades. `primary`, `secondary` and `destructive` have a `*-hover` color. Disabled states now use opacity.

## New: `THEME_COLORS`

`THEME_COLORS` maps every theme role to a palette color, for both themes:

```ts
import { THEME_COLORS } from '@junipero/core';

THEME_COLORS.dark.background; // '#0a0a0a'
THEME_COLORS.light['muted-foreground']; // '#5c5c5c'
```

Roles: `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `primary`, `primary-hover`, `primary-foreground`, `secondary`, `secondary-hover`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `border`, `input`, `ring`, `destructive`, `destructive-hover`, `destructive-foreground`, `danger`, `danger-subtle`, `danger-border`, `success`, `success-subtle`, `success-border`, `warning`, `warning-subtle`, `warning-border`, `info`, `info-subtle`, `info-border`, `overlay` and `shadow`.

The `ThemeName` (`'dark' | 'light'`) and `ThemeColorName` types are exported too.

In a browser, read the CSS variables (`var(--color-primary)`…) instead of the hex values: they follow the active theme.

## New: marquee helpers

`getMarqueeRect(x1, y1, x2, y2)` and `getMarqueeSelection(container, rect, { selector, getId })` power `InfiniteCanvas.Marquee` in `@junipero/react`. Use them to build your own rectangle selection. By default, items are elements with a `data-marquee-id` attribute.

## Everything else

The object, date, color-conversion and number helpers (`classNames`, `get`, `set`, `omit`, `mergeDeep`, `parseColor`, `startOfDay`, `formatThousand`, `mockState`…) and `ensureNode` keep the same API.
