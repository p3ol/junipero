# Migrating @junipero/hooks from v3 to v4

## React 19 is required

The `react` peer dependency is now `^19.0.0`. React 16, 17 and 18 are no longer supported.

## Existing hooks

`useEventListener`, `useInterval`, `useTimeout`, `useEffectAfterMount` and `useLayoutEffectAfterMount` have the same signatures and behavior as in v3. Apart from upgrading React, there is nothing to change.

## New hooks

These hooks are used by `@junipero/react` v4 and are available for your own components:

- `useControllableState({ value, defaultValue, onChange })` returns `[value, setValue]` for a value that can be either controlled or uncontrolled. `onChange` only fires when the value actually changes.
- `useMergedRefs(...refs)` merges several refs (callback refs or ref objects) into one callback ref.
- `useOpenState({ open, defaultOpen, onOpenChange, disabled })` returns `{ opened, open(), close(), toggle(), setOpened() }` for any open/closed state. It closes automatically when `disabled` becomes true.
- `usePortalContainer(container)` resolves a portal container given as a selector string, element or fragment, and returns `{ ready, container }`.
- `usePresence(present)` returns `[mounted, ref]`. It keeps an element mounted until its CSS exit animation (`animationend`) has finished.

```tsx
import { useControllableState } from '@junipero/hooks';

const Counter = ({ value, defaultValue = 0, onValueChange }) => {
  const [count, setCount] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  return <button onClick={() => setCount(c => c + 1)}>{ count }</button>;
};
```
