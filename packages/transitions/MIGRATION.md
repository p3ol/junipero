# Migrating @junipero/transitions from v3 to v4

## Do you still need this package?

`@junipero/react` v4 components no longer take an `animate` prop: they animate themselves with CSS, based on Radix's `data-state` attributes. If you only used `@junipero/transitions` to animate Junipero's dropdowns, tooltips or modals, remove the `animate` props and uninstall the package:

```tsx
// v3
import { slideInDownMenu } from '@junipero/transitions';

<DropdownMenu animate={slideInDownMenu}>…</DropdownMenu>

// v4
<DropdownMenu.Content>…</DropdownMenu.Content>
```

Keep the package if you use `Transition` or the `animate*` helpers to animate your own components.

## `@junipero/react` is no longer a dependency

`Transition` and the `TRANSITION_STATE_*` constants moved here from `@junipero/react`. They work the same way, but are imported from this package:

```tsx
// v3
import { Transition } from '@junipero/react';

// v4
import { Transition } from '@junipero/transitions';
```

The exported types `TransitionProps` and `TransitionTimeoutObject` moved too.

## Import the CSS from this package

The animation classes (`jp-slide-in-up`, `jp-slide-in-down-menu`, `jp-appear-bounce-modal`…) used to ship with `@junipero/theme`, which no longer includes them. Import them from this package instead:

```js
// v3
import '@junipero/theme/dist/junipero.min.css';
// or
import '@junipero/theme/dist/css/transitions.min.css';

// v4
import '@junipero/transitions/transitions.css';
```

The class names are unchanged, so your own CSS based on them keeps working.

## React 19 is required

The `react` and `react-dom` peer dependencies are now `^19.0.0`.

## Unchanged

`animateMenu`, `animateModal`, `animate` and all the ready-made helpers (`slideInUpMenu`, `slideInDownMenu`, `slideInUpModal`, `slideInLeftModal`, `appearBounceModal`, `slideInUp`, `slideInDown`…) keep the same signatures.
