<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.junipero.design/v3/logo/junipero-logo-dark.svg" />
  <img src="https://cdn.junipero.design/v3/logo/junipero-logo.svg" height="50" />
</picture>

<br />

[![npm](https://img.shields.io/npm/v/@junipero/react.svg)](https://www.npmjs.com/package/@junipero/react)

<h3>@junipero/react</h3>
<p>Simple and beautiful React components for the web</p>

</div>

## Installation

```bash
yarn add @junipero/react
```

## Usage

Junipero v4 is styled with [Tailwind CSS v4](https://tailwindcss.com). Import Tailwind and the Junipero theme in your main stylesheet:

```css
@import "tailwindcss";
@import "@junipero/react/theme.css";
```

The theme defines the design tokens (`bg-background`, `text-muted-foreground`, `border-input`…), the fonts and the control sizes, and tells Tailwind to scan Junipero's components for their classes.

Not using Tailwind? Install [`@junipero/theme`](https://github.com/p3ol/junipero/tree/master/packages/theme) and import its precompiled stylesheet instead:

```javascript
import '@junipero/theme/dist/junipero.min.css';
```

Load the fonts (Geist, Geist Mono and Space Grotesk), for example from Google Fonts:

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Space+Grotesk:wght@400;500&display=swap" rel="stylesheet">
```

Then use the components:

```javascript
import { Button, Field, TextField } from '@junipero/react';

export default () => (
  <Field.Root>
    <Field.Label>Offer name</Field.Label>
    <TextField.Root placeholder="e.g. Premium annual" />
    <Field.Description>Only visible inside Poool.</Field.Description>
  </Field.Root>
);
```

### Themes

Junipero is light by default. Add the `dark` class (or `data-theme="dark"`) on any element, usually `<html>`, to switch it and its children to the dark theme, and `light` / `data-theme="light"` to switch back.

### Sizes

Controls (buttons, fields, selects…) accept a `size` prop from `"1"` to `"4"`, like Radix Themes; the default is `"2"`. You can also set the size of every control inside an element with the `control-1` to `control-4` utilities: a control without a `size` prop inherits it.

### Overriding styles

Every component accepts a `className`, appended after its own classes. Each part has a `j-<part>` class (`j-button`, `j-dialog-content`…) and a matching `data-slot` attribute you can target, and its state is in `data-*` attributes (`data-state`, `data-disabled`…). Junipero does not merge conflicting Tailwind classes: use Tailwind's important modifier (e.g. `h-10!`) when you need to override one of the component's own utilities. To style parts rendered in portals (menus, tooltips, dialogs…) from one place, use the variants of [@junipero/tailwind-plugin](https://github.com/p3ol/junipero/tree/master/packages/tailwind-plugin) (`floating:`, `dropdown-menu-item:`, `dialog-close:`…).

#### Dependencies

These libraries are not bundled with Junipero and required at runtime:
- [react](https://www.npmjs.com/package/react)
- [react-dom](https://www.npmjs.com/package/react-dom)
- [tailwindcss](https://www.npmjs.com/package/tailwindcss) v4 (to build the styles)

## [Documentation](https://junipero.design/components)

https://junipero.design/components

## Contributing

Please check the [CONTRIBUTING.md](https://github.com/p3ol/junipero/tree/master/CONTRIBUTING.md) doc for contribution guidelines.

## License

This software is licensed under [MIT](https://github.com/p3ol/junipero/tree/master/LICENSE).
