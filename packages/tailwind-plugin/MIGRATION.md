# Migrating @junipero/tailwind-plugin from v3 to v4

The plugin now targets `@junipero/react` v4: its variants work with `data-slot` attributes instead of v3's `junipero` class names, and its colors come from the v4 palette.

## Installation

`@junipero/core` v4 is now a peer dependency. The plugin still works with Tailwind CSS v3 and v4. With v4, load it from your stylesheet:

```css
@import "tailwindcss";
@plugin "@junipero/tailwind-plugin";
```

If you use `@junipero/react`, you may not need the plugin for colors: `@junipero/react/theme.css` already defines the same theme colors. You only need the plugin for its variants.

## Colors

The v3 colors are gone (`velvet`, `lime`, `grapefruit`, `sunglow`, `onyx`, `slate`, `mischka`, the `dark-*` colors and their `-hover` / `-active` / `-disabled` / `-background` shades). The plugin now adds:

- the palette from `COLORS` in `@junipero/core`: `neutral-*`, `green-*`, `amber-*`, `red-*`, `blue-*`, `prism-*`, `tile-*` and `alpha-*`;
- the theme colors from `THEME_COLORS`, backed by `--color-*` CSS variables: `background`, `foreground`, `primary`, `muted-foreground`, `border`, `input`, `ring`, `danger`, `success`, `warning`, `info`…

```html
<!-- v3 -->
<p class="text-onyx dark:text-seashell">…</p>
<button class="bg-velvet hover:bg-velvet-hover">…</button>
<span class="text-grapefruit">…</span>

<!-- v4 -->
<p class="text-foreground">…</p>
<button class="bg-primary hover:bg-primary-hover text-primary-foreground">…</button>
<span class="text-danger">…</span>
```

The theme colors switch automatically. The plugin defines them for light (`:root`, `.light`, `[data-theme=light]`) and dark (`.dark`, `[data-theme=dark]`), so you no longer need `dark:` variants to swap colors. As in v3, light is the default and the `dark` class on `<html>` switches to dark.

See the [@junipero/core migration guide](../core/MIGRATION.md#colors-was-replaced) for the closest equivalent of each v3 color.

## Removed variants and utilities

| v3 | v4 |
| --- | --- |
| `dropdown-open:` | `dropdown-menu-open:` (or `floating-open:` for any open popover) |
| `dropdown-menu-inner:` | `dropdown-menu:` |
| `tooltip-inner:` | `tooltip:` |
| `serie-[color]` | removed: chart series are colored automatically. Set a text color on a `Curve` (e.g. `className="text-prism-cyan"`) to override it, see the [@junipero/react-d3-plugin migration guide](../react-d3-plugin/MIGRATION.md) |
| `curve:`, `bar:`, `dot:`, `bar-nth-[n]:` | removed: style chart parts with `slot-[name]:` (e.g. `slot-[chart-curve-line]:`, `slot-[chart-bar-rect]:`), or in CSS with their `j-chart-*` classes (`.j-chart-curve-line`…) |

## New variants

- `floating:` targets every floating surface: popovers, dropdown menus, select and combobox lists, date and color pickers, tooltips and dialogs.
- One variant per part: `popover:`, `dropdown-menu:`, `dropdown-menu-item:`, `dropdown-menu-label:`, `dropdown-menu-separator:`, `tooltip:`, `tooltip-arrow:`, `dialog:`, `dialog-overlay:`, `dialog-header:`, `dialog-body:`, `dialog-footer:`, `dialog-title:`, `dialog-description:`, `dialog-close:`, `select:`, `select-item:`, `combobox:`, `combobox-item:`, `date-picker:` and `color-field:`.
- `slot-[name]:` targets any element with `data-slot="name"`.
- Open-state variants style a trigger, or anything inside it, while its popover is open: `popover-open:`, `dropdown-menu-open:`, `tooltip-open:`, `dialog-open:`, `select-open:`, `combobox-open:`, `date-picker-open:`, `color-field-open:` and `floating-open:`.

Part variants match the element itself and any matching element inside it. Put them on `body` (or on the `container` you portal into) to style every instance at once:

```html
<body class="floating:shadow-none dropdown-menu-item:h-9">…</body>
```
