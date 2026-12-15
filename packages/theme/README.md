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

Apps that already use Tailwind should import `@junipero/react/theme.css` from their own stylesheet instead, so the components share the app's utilities.

### Themes

Dark is the default. Add the `light` class or `data-theme="light"` to any element (usually `<html>`) to switch its subtree to the light theme, and `dark` / `data-theme="dark"` to switch back.

### Reset

The stylesheet doesn't reset your page. It ships a reset scoped to Junipero's components (every element with a `data-slot` attribute and everything inside it), so content you render inside a component also gets it.

### Overriding styles

Everything is in cascade layers, so any CSS of yours that isn't in a layer wins over Junipero's styles. Target a part with its `data-slot` attribute:

```css
[data-slot="button"] {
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
