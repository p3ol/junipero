<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.junipero.design/v3/logo/junipero-logo-dark.svg" />
  <img src="https://cdn.junipero.design/v3/logo/junipero-logo.svg" height="50" />
</picture>

<br />

[![npm](https://img.shields.io/npm/v/@junipero/theme.svg)](https://www.npmjs.com/package/@junipero/theme)

<h3>@junipero/theme</h3>
<p>Precompiled stylesheet for apps without Tailwind</p>

</div>

## Installation

```bash
yarn add @junipero/theme
```

## Usage

`@junipero/theme` is the precompiled stylesheet of `@junipero/react`, for apps that don't use Tailwind. It contains the design tokens, the light and dark themes, and only the utilities Junipero's components need.

```javascript
import '@junipero/theme/dist/junipero.min.css';
```

To load only some components, import the base styles (design tokens, themes and reset) first, then the components you use:

```css
@import "@junipero/theme/dist/css/base.min.css";
@import "@junipero/theme/dist/css/TextField.min.css";
@import "@junipero/theme/dist/css/Dialog.min.css";
/* ...and so on */
```

The full list is available inside the `dist/css` folder.

Apps that already use Tailwind should import `@junipero/react/theme.css` from their own stylesheet instead, so the components share the app's utilities.

### Themes

Light is the default. Add the `dark` class or `data-theme="dark"` to any element (usually `<html>`) to switch its subtree to the dark theme, and `light` / `data-theme="light"` to switch back.

### Reset

The stylesheet doesn't reset your page. It ships a reset scoped to Junipero's components (every element with a `data-slot` attribute and everything inside it), so content you render inside a component also gets it.

### Overriding styles

Everything is in cascade layers, so any CSS of yours that isn't in a layer wins over Junipero's styles. Target a part with its `j-<part>` class or its `data-slot` attribute:

```css
.j-button {
  border-radius: 999px;
}
```

Global element selectors (`button { … }`) apply to the components too.

## [Documentation](https://junipero.design/foundations)

https://junipero.design/foundations

## Contributing

Please check the [CONTRIBUTING.md](https://github.com/p3ol/junipero/tree/master/CONTRIBUTING.md) doc for contribution guidelines.

## License

This software is licensed under [MIT](https://github.com/p3ol/junipero/tree/master/LICENSE).
