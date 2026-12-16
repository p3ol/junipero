# Migrating @junipero/theme from v3 to v4

In v3, `@junipero/theme` contained the stylesheets of every Junipero component. In v4, `@junipero/react` components are styled with Tailwind CSS v4. `@junipero/theme` is now only the precompiled version of those styles, for apps that don't use Tailwind.

## Do you still need this package?

- **Your app uses Tailwind CSS v4**: uninstall `@junipero/theme` and import the theme from `@junipero/react` in your stylesheet. The components then share your app's utilities:

  ```css
  @import "tailwindcss";
  @import "@junipero/react/theme.css";
  ```

- **Your app doesn't use Tailwind**: keep `@junipero/theme` and import its stylesheet, as in v3:

  ```js
  import '@junipero/theme/dist/junipero.min.css';
  ```

## Per-component files

You can still import components one by one from `dist/css`, but the files changed:

- `base.min.css` replaces `reset.min.css`, `icons.min.css`, `texts.min.css`, `titles.min.css` and the `*.dark.min.css` files. It contains the design tokens, the light and dark themes, and the reset. Import it first.
- Each component file is named after its v4 component, so most names changed (`TextField.min.css` is still there, but `SelectField.min.css` is now `Select.min.css` or `Combobox.min.css`, `Modal.min.css` is now `Dialog.min.css`…). See the [@junipero/react migration guide](../react/MIGRATION.md#compound-components) for the new names.
- A component file includes the styles of the components it renders: `Dialog.min.css` covers the dialog's close button, `DatePicker.min.css` its calendar, and so on.

```css
/* v3 */
@import "@junipero/theme/dist/css/reset.min.css";
@import "@junipero/theme/dist/css/TextField.min.css";
@import "@junipero/theme/dist/css/Modal.min.css";

/* v4 */
@import "@junipero/theme/dist/css/base.min.css";
@import "@junipero/theme/dist/css/TextField.min.css";
@import "@junipero/theme/dist/css/Dialog.min.css";
```

The Sass sources are no longer published. The transition classes (`jp-slide-in-up`…) moved to `@junipero/transitions/transitions.css`, and the chart styles to `@junipero/react-d3-plugin/theme.css`.

## Themes

As in v3, light is the default and the `dark` class on `<html>` switches to the dark theme. You can also use `data-theme="dark"`, and any element can switch its own subtree with `dark` or `light`:

```html
<html class="dark">
```

Both themes are in `base.min.css` and `junipero.min.css`: there are no separate `*.dark.min.css` files anymore.

## The reset no longer applies to the whole page

v3 reset every element of the page. v4 only resets Junipero's components: elements with a `data-slot` attribute and everything inside them. If your app relied on v3's global reset (`box-sizing`, margins, font), add your own.

## Fonts

v3 used DM Sans and Visby CF. v4 uses Geist, Geist Mono and Space Grotesk, which you have to load yourself, for example from Google Fonts:

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Space+Grotesk:wght@400;500&display=swap" rel="stylesheet">
```

## CSS variables

The `--junipero-*` variables are gone (`--junipero-font-family`, `--junipero-velvet`, `--junipero-onyx`…). v4 uses Tailwind's theme variables:

| v3 | v4 |
| --- | --- |
| `--junipero-font-family` | `--font-sans` |
| `--junipero-titles-font-family` | `--font-display` |
| `--junipero-velvet`, `--junipero-onyx`… | `--color-primary`, `--color-foreground`, `--color-border`… (see the [@junipero/core migration guide](../core/MIGRATION.md) for the closest equivalent of each color) |

Control sizes use `--control-height`, `--control-padding-x`, `--control-gap`, `--control-font-size` and `--control-line-height`.

## Utility classes are gone

The v3 global classes no longer exist:

- **Text sizes**: `.junipero.secondary`, `.junipero.info` and `.junipero.extra`. Use Tailwind text utilities (`text-sm`, `text-xs`…) or your own CSS.
- **Titles**: `h1.junipero` to `h6.junipero`. Use your own CSS.
- **Icons**: the `junipero-icons` icon font. Use the SVG icons from `@junipero/react` (`Icons.*`) or your own icon set.

## Overriding styles

v3 styles were plain, high-specificity CSS (`.junipero.button.primary`). v4 styles are in cascade layers, so any CSS of yours outside a layer wins over them. Every part has a `j-<part>` class (and a matching `data-slot` attribute) to target it. They replace v3's `junipero <component>` classes, so v3 and v4 styles can't collide while you migrate:

```css
/* v3 */
.junipero.button { border-radius: 999px; }

/* v4 */
.j-button { border-radius: 999px; }
```
