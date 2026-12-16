<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.junipero.design/v3/logo/junipero-logo-dark.svg" />
  <img src="https://cdn.junipero.design/v3/logo/junipero-logo.svg" height="50" />
</picture>

<br />

[![npm](https://img.shields.io/npm/v/@junipero/tailwind-plugin.svg)](https://www.npmjs.com/package/@junipero/tailwind-plugin)

<h3>@junipero/tailwind-plugin</h3>
<p>A plugin to use Junipero styles with Tailwind CSS</p>

</div>

## Installation

```bash
yarn add @junipero/tailwind-plugin
```

## Usage

With Tailwind CSS v4:

```css
@import "tailwindcss";
@plugin "@junipero/tailwind-plugin";
```

With Tailwind CSS v3:

```javascript
// tailwind.config.js
const junipero = require('@junipero/tailwind-plugin');

module.exports = {
  plugins: [
    junipero,
  ],
};
```

The plugin adds the Junipero colors, all defined in `@junipero/core` (`COLORS` and `THEME_COLORS`):

- the palette: `neutral-*`, `green-*`, `amber-*`, `red-*`, `blue-*`, `prism-*`, `tile-*` and `alpha-*` (e.g. `bg-neutral-800`, `text-prism-pink`);
- the theme colors, backed by CSS variables: `background`, `foreground`, `primary`, `muted-foreground`, `border`, `input`, `ring`, `danger`… (e.g. `bg-background`, `border-input`). They follow the light theme by default and switch with the `dark` / `light` classes or `data-theme` attribute.

If you use `@junipero/react`, importing `@junipero/react/theme.css` already gives you the same colors.

### Variants

It also adds variants to style the parts of `@junipero/react` components, especially the ones rendered in a portal:

- `floating:` targets every floating surface (popovers, dropdown menus, select and combobox lists, date & color pickers, tooltips and dialogs);
- `popover:`, `dropdown-menu:`, `dropdown-menu-item:`, `dropdown-menu-label:`, `dropdown-menu-separator:`, `tooltip:`, `tooltip-arrow:`, `dialog:`, `dialog-overlay:`, `dialog-header:`, `dialog-body:`, `dialog-footer:`, `dialog-title:`, `dialog-description:`, `dialog-close:`, `select:`, `select-item:`, `combobox:`, `combobox-item:`, `date-picker:` and `color-field:` target one part;
- `slot-[name]:` targets any element with `data-slot="name"`.

These variants apply to the element itself or to any matching element inside it. Use them on a component to style its inner parts, or on `body` (or the `container` you portal into) to style every instance:

```html
<body class="floating:shadow-none dropdown-menu-item:h-9">
  <Dialog.Content className="dialog-close:hidden">…</Dialog.Content>
</body>
```

Open variants style a trigger, or anything inside it, while its popover is open: `popover-open:`, `dropdown-menu-open:`, `tooltip-open:`, `dialog-open:`, `select-open:`, `combobox-open:`, `date-picker-open:`, `color-field-open:`, and `floating-open:` for any of them:

```html
<DropdownMenu.Trigger className="dropdown-menu-open:bg-accent">
  Options <ChevronDown className="floating-open:rotate-180" />
</DropdownMenu.Trigger>
```


## [Documentation](https://junipero.design/foundations)

https://junipero.design/foundations

## Contributing

Please check the [CONTRIBUTING.md](https://github.com/p3ol/junipero/tree/master/CONTRIBUTING.md) doc for contribution guidelines.

## License

This software is licensed under [MIT](https://github.com/p3ol/junipero/tree/master/LICENSE).
