<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://cdn.junipero.design/v3/logo/junipero-logo-dark.svg" />
  <img src="https://cdn.junipero.design/v3/logo/junipero-logo.svg" height="50" />
</picture>

<br />

[![npm](https://img.shields.io/npm/v/@junipero/transitions.svg)](https://www.npmjs.com/package/@junipero/transitions)

<h3>@junipero/transitions</h3>
<p>A collection of React transitions we use everywhere</p>

</div>

## Installation

```bash
yarn add @junipero/transitions
```

## Usage

```javascript
import { Transition, slideInUpMenu } from '@junipero/transitions';
import '@junipero/transitions/transitions.css';

export default ({ opened }) => (
  <>
    <Transition in={opened} name="jp-slide-in-up" timeout={200}>
      <div>Hello</div>
    </Transition>

    { slideInUpMenu(<div>Menu</div>, { opened }) }
  </>
);
```

`@junipero/transitions` has no dependency on `@junipero/react`. Junipero's own components animate with CSS and Radix `data-state` attributes and don't need this package.

## [Documentation](https://junipero.design/components/transition)

https://junipero.design/components/transition

## Contributing

Please check the [CONTRIBUTING.md](https://github.com/p3ol/junipero/blob/master/CONTRIBUTING.md) doc for contribution guidelines.

## License

This software is licensed under [MIT](https://github.com/p3ol/junipero/blob/master/LICENSE).
