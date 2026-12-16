# Migrating @junipero/react from v3 to v4

Junipero v4 is a rewrite of `@junipero/react` on [Radix](https://www.radix-ui.com/primitives) primitives and Tailwind CSS v4. Every v3 component still exists, but most are now compound components with Radix-style APIs. Read the [general changes](#general-changes) first: they apply to every component. Then find your components in the sections that follow: [Forms](#forms), [Menus and overlays](#menus-and-overlays), [Display and feedback](#display-and-feedback), [Navigation](#navigation), [Brand and icons](#brand-and-icons) and [Canvas, graph and drag & drop](#canvas-graph-and-drag--drop).

## Requirements

- React 19: the `react` and `react-dom` peer dependencies are now `^19.0.0`.
- Tailwind CSS v4 (optional peer dependency), or the precompiled `@junipero/theme` stylesheet if your app doesn't use Tailwind.
- `@junipero/core` and `@junipero/hooks` v4, installed automatically.

## Styles

Sass and the `@junipero/theme` component stylesheets are gone. With Tailwind, import the theme from your main stylesheet. Tailwind then scans Junipero's components for their classes:

```css
@import "tailwindcss";
@import "@junipero/react/theme.css";
```

Without Tailwind, keep `@junipero/theme` and import `@junipero/theme/dist/junipero.min.css`. See the [@junipero/theme migration guide](../theme/MIGRATION.md).

Then load the new fonts (Geist, Geist Mono and Space Grotesk), for example from Google Fonts:

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Space+Grotesk:wght@400;500&display=swap" rel="stylesheet">
```

Themes work as in v3: light is the default, and the `dark` class (or `data-theme="dark"`) on `<html>` switches to the dark theme. Any element can switch its own subtree with `dark` or `light`:

```html
<html class="dark">
```

## General changes

### Compound components

Most components are now namespaces of parts, named like Radix's:

```tsx
// v3
<Modal ref={modalRef}>…</Modal>

// v4
<Dialog.Root>
  <Dialog.Trigger>…</Dialog.Trigger>
  <Dialog.Content>…</Dialog.Content>
</Dialog.Root>
```

Several components were renamed:

| v3 | v4 |
| --- | --- |
| `TextField` (multiline) | `TextArea` |
| `TextField` | `TextField.Root` |
| `FieldControl`, `Abstract` | `Field.Root`, `Field.Description` |
| `FieldGroup`, `FieldAddon` | `InputGroup.Root`, `InputGroup.Addon` |
| `CheckboxField` | `Checkbox` |
| `RadioField` | `RadioGroup.Root` |
| `Toggle` | `Switch` |
| `DateField` | `DatePicker` |
| `SelectField` | `Combobox.Root`, or `Select.*` for simple single-value selects |
| `Dropdown`, `DropdownToggle`, `DropdownMenu`, `DropdownItem`, `DropdownGroup` | `DropdownMenu.*`, or `Popover.*` for custom content |
| `Modal`, `ModalControl` | `Dialog.*` |
| `Tooltip` | `Tooltip.Simple`, or `Tooltip.*` |
| `Alert`, `Toast`, `Card` | `Alert.*`, `Toast.*`, `Card.*` |
| `BreadCrumb`, `BreadCrumbItem` | `Breadcrumb.Root`, `Breadcrumb.Item` |
| `Tabs`, `Tab` | `Tabs.*` |
| `Stepper`, `Step` | `Stepper.Root`, `Stepper.Step` |
| `List`, `ListColumn`, `ListItem`, `ListCell` | `Table.*` |
| `InfiniteCanvas`, `InfiniteCanvasZoom` | `InfiniteCanvas.Root`, `InfiniteCanvas.Zoom` |
| `Graph`, `GraphNode`, `GraphEdge`, `GraphHandle`, `GraphConnectionLine` | `Graph.Root`, `Graph.Node`, `Graph.Edge`, `Graph.Handle`, `Graph.ConnectionLine` |
| `Transition` | moved to [`@junipero/transitions`](../transitions/MIGRATION.md) |
| `Arrows`, `Remove`, `ArrowLeft`… | `Icons.*` |

New components: `Avatar`, `Combobox`, `IconButton`, `Pagination`, `Popover`, `PrismBackground`, `SegmentedControl`, `Select` and `TextArea`.

### Refs point at DOM elements

The `JuniperoRef` imperative handles (`innerRef`, `isJunipero`, `open()`, `close()`, `reset()`, `focus()`…) are gone. `ref` now gives you the rendered DOM element:

```tsx
// v3
const ref = useRef<TextFieldRef>(null);
ref.current.innerRef.current.focus();

// v4
const ref = useRef<HTMLInputElement>(null);
ref.current.focus();
```

- To open or close something, use the `open` / `onOpenChange` props (see below), or the component's hook (`useDialog()`, `useDropdownMenu()`, `useTooltip()`) from inside its root.
- Fields no longer have a `reset()` method: they reset with their parent `<form>`.
- `InfiniteCanvas.Root` and `Graph.Root` still have an imperative API, now passed through an `apiRef` prop.

### Values: `onChange` → `onValueChange`

Every field now uses the same API:

```tsx
// v3
<TextField value={name} onChange={({ value, valid, dirty }) => setName(value)} />

// v4
<TextField.Root value={name} onValueChange={(value, { valid, dirty }) => setName(value)} />
```

- `onChange({ value, valid, dirty })` → `onValueChange(value, { valid, dirty })`. Checkboxes and switches use `onCheckedChange(checked, { valid, dirty })`. Where `onChange` still exists, it is the native DOM event.
- `value` is now fully controlled. In v3 it was an initial value that was synced when it changed. Use `defaultValue` (or `defaultChecked`) for an uncontrolled field.
- `valid={false}` → `invalid` (the inverse). `invalid` forces the invalid state.
- `required`, `disabled` and `invalid` can be set once on `Field.Root` for the control inside it.

### Open state: `opened` / `onToggle` → `open` / `onOpenChange`

```tsx
// v3
<Dropdown opened={opened} onToggle={({ opened }) => setOpened(opened)}>

// v4
<DropdownMenu.Root open={open} onOpenChange={setOpen}>
```

`defaultOpen` sets the initial state of an uncontrolled component.

### Floating content

- `placement="bottom-start"` → `side="bottom" align="start"`, on the `Content` part.
- Menus, popovers, tooltips and dialogs are always portalled, to `document.body` by default. Set `container` on the `Content` part to change it.
- `clickOptions`, `hoverOptions`, `dismissOptions` and `floatingOptions` (floating-ui) are gone. Use the Radix props on `Content` instead (`sideOffset`, `alignOffset`, `avoidCollisions`, `collisionPadding`, `onEscapeKeyDown`, `onPointerDownOutside`…).

### Animations

`animate`, `animateMenu`, `animateAlert`, `animateToast` and `animationTimeout` are removed. Components animate themselves with CSS based on their `data-state` attribute, and `@junipero/transitions` is no longer needed for them. `apparition="css"` → `forceMount`.

### `tag` → `asChild`

Polymorphic components no longer take a `tag` prop. Use `asChild` to render your own element instead, as in Radix:

```tsx
// v3
<Button tag="a" href="/offers">Offers</Button>

// v4
<Button asChild>
  <a href="/offers">Offers</a>
</Button>
```

### Class modifiers → props

v3 components were styled with modifier classes (`className="primary small"`). These are now props:

```tsx
// v3
<Button className="danger">Delete</Button>
<Badge className="primary">12</Badge>
<Spinner className="small" />

// v4
<Button variant="destructive">Delete</Button>
<Badge variant="solid">12</Badge>
<Spinner size={16} />
```

Controls (buttons, fields, selects…) have a new `size` prop, from `"1"` to `"4"` (28, 32, 40 and 48px; the default is `"2"`). The `control-1` to `control-4` utilities set the size of every control inside an element that has no `size` prop.

### Styling

Every part now has a `j-<part>` class (`j-button`, `j-dialog-content`, `j-dropdown-menu-item`…) and a matching `data-slot` attribute. The v3 `junipero <component>` classes are gone, so v3 and v4 styles can't collide while you migrate. So are the state classes (`opened`, `active`, `dirty`, `invalid`…): states are now `data-*` attributes (`data-state="open"`, `data-disabled`, `data-highlighted`…).

```css
/* v3 */
.junipero.dropdown-menu .menu-inner { … }
.junipero.dropdown-item.active { … }

/* v4 */
.j-dropdown-menu-content { … }
.j-dropdown-menu-item[data-highlighted] { … }
```

The part names are the ones used in the [component reference](#forms), in kebab case: `TextField.Root` is `j-text-field`, `Dialog.Content` is `j-dialog-content`. A component built on another one also gets its classes: an `IconButton` has both `j-button` and `j-icon-button`.

- `className` is appended after the component's own classes. Junipero doesn't merge conflicting Tailwind classes, so use Tailwind's important modifier (e.g. `h-10!`) to override one of the component's utilities.
- To style portalled parts from one place, use the variants of [`@junipero/tailwind-plugin`](../tailwind-plugin/MIGRATION.md) (`floating:`, `dropdown-menu-item:`, `dialog-close:`…).
- The v3 `--junipero-*` CSS variables are replaced by Tailwind theme variables (`--color-primary`, `--color-border`, `--font-sans`…).

### Re-exports

`@junipero/react` still re-exports the `@junipero/core` helpers and `@junipero/hooks`. It now also exports `THEME_COLORS` and the new hooks (`useControllableState`, `useMergedRefs`, `useOpenState`, `usePortalContainer` and `usePresence`). `COLORS` now holds the v4 palette; see the [@junipero/core migration guide](../core/MIGRATION.md).

## Forms

### `TextField`, `FieldControl`, `Label`, `Abstract` → `TextField`, `TextArea`, `Field`, `Label`

`TextField` is now a compound component (`TextField.Root` and `TextField.Slot`), and multiline fields use a separate `TextArea`. `FieldControl` becomes `Field.Root` and `Abstract` becomes `Field.Description`. The new `Field.Message` shows an error message. Inside a `Field.Root`, `Field.Label` is linked to the control automatically, so you no longer need to pair `id` and `htmlFor`.

```tsx
// v3
<FieldControl>
  <Label htmlFor="name">Offer name</Label>
  <TextField
    id="name"
    required
    value={name}
    onChange={({ value, valid }) => setName(value)}
    onValidate={v => String(v).length >= 3}
  />
  <Abstract>Only visible internally.</Abstract>
</FieldControl>

<TextField rows={6} placeholder="Description" />

// v4
<Field.Root required>
  <Field.Label>Offer name</Field.Label>
  <TextField.Root
    value={name}
    onValueChange={(value, { valid, dirty }) => setName(value)}
    onValidate={v => String(v ?? '').length >= 3}
  >
    <TextField.Slot side="right">%</TextField.Slot>
  </TextField.Root>
  <Field.Description>Only visible internally.</Field.Description>
  <Field.Message>Must be at least 3 characters.</Field.Message>
</Field.Root>

<TextArea rows={6} placeholder="Description" />
```

- `onChange({ value, valid, dirty })` → `onValueChange(value, { valid, dirty })`. `onChange` still exists, but it now receives the native `ChangeEvent`.
- `required` and `disabled` can be set once on `Field.Root`, and every control inside it inherits them. `Field.Root` also accepts `invalid`. Its `id` goes to the control, not to the wrapper `<div>`.
- `onValidate(value, { required, dirty })` keeps the same signature. The default validator now accepts `0` and rejects empty arrays.
- Multiline fields (`rows > 1`) → `<TextArea>`, which has the same field API.
- Use `<TextField.Slot side="left" | "right">` for icons and suffixes. Other children still render inside the wrapper.
- `type="number"` still parses the value as a number. The input now blurs on wheel only for `type="number"`.
- `Field.Message` only renders while the field is invalid: dirty, failing validation and not focused. Pass `forceMatch` to always show it. `Field.Description` is hidden while a message is shown.
- The standalone `Label` is now a plain styled `<label>`. It no longer turns red when the field is invalid.
- `useFieldControl()` / `FieldControlContext` → `useField()` / `FieldContext`. The new `useFieldState()` helps build custom controls.

### `FieldGroup`, `FieldAddon` → `InputGroup`

The layout is the same, now as a namespace.

```tsx
// v3
<FieldGroup>
  <FieldAddon>€</FieldAddon>
  <TextField type="number" />
  <Button>Update</Button>
</FieldGroup>

// v4
<InputGroup.Root size="2">
  <InputGroup.Addon>€</InputGroup.Addon>
  <TextField.Root type="number" />
  <Button>Update</Button>
</InputGroup.Root>
```

- `tag` → `asChild`, on both parts.
- The group no longer needs to be wrapped in `FieldControl`. Addons no longer get a `focused` state.
- New: `size` on `InputGroup.Root` sizes every control inside it.

### `CheckboxField` → `Checkbox`

`Checkbox` is built on Radix Checkbox. Children are still the label, and the new `description` prop adds help text under it.

```tsx
// v3
<CheckboxField checked={checked} required onChange={({ checked }) => setChecked(checked)}>
  I accept the terms
</CheckboxField>

// v4
<Checkbox
  checked={checked}
  required
  description="You can read them here."
  onCheckedChange={(checked, { valid, dirty }) => setChecked(checked)}
>
  I accept the terms
</Checkbox>
```

- `onChange({ value, checked })` → `onCheckedChange(checked, { valid, dirty })`.
- Use `defaultChecked` for an uncontrolled checkbox. `'indeterminate'` is still supported.
- `value` is now the value submitted with the form when the box is checked (Radix's default is `"on"`). It is no longer passed back to the change callback.

### `RadioField` → `RadioGroup`

`RadioField` becomes `RadioGroup.Root`, built on Radix RadioGroup. `options` and the `parse*` props still work, or you can compose `RadioGroup.Item` children instead.

```tsx
// v3
<RadioField
  className="boxed"
  options={fruits}
  value={fruit}
  onChange={({ value, valid }) => setFruit(value)}
/>

// v4
<RadioGroup.Root
  variant="boxed"
  options={fruits}
  value={fruit}
  onValueChange={(value, { valid, dirty }) => setFruit(value)}
/>

<RadioGroup.Root defaultValue="monthly" onValueChange={setPlan}>
  <RadioGroup.Item value="monthly">Monthly</RadioGroup.Item>
  <RadioGroup.Item value="yearly" description="Save 20%">Yearly</RadioGroup.Item>
</RadioGroup.Root>
```

- `onChange({ value, valid })` → `onValueChange(value, { valid, dirty })`.
- `className="boxed"` → `variant="boxed"`.
- `options`, `parseTitle`, `parseValue` and `parseDescription` are unchanged, as are the option fields (`id`, `title`, `description`, `value` and `disabled`).
- New: `RadioGroup.Item` (`value`, `description`, `disabled`) and `orientation="horizontal"`.

### `Toggle` → `Switch`

`Toggle` is renamed `Switch` and built on Radix Switch. It now supports field validation.

```tsx
// v3
<Toggle checked={on} onChange={({ checked }) => setOn(checked)}>
  Paywall active
</Toggle>

// v4
<Switch checked={on} onCheckedChange={(checked, { valid, dirty }) => setOn(checked)}>
  Paywall active
</Switch>
```

- `onChange({ value, checked })` → `onCheckedChange(checked, { valid, dirty })`. Use `defaultChecked` for an uncontrolled switch.
- `value` is now the value submitted with the form when the switch is on.
- v3's default `tabIndex` of `1` is removed: the switch is a normal focusable `<button>`.
- New: `required`, `invalid` and `onValidate`.

### `Slider`

`Slider` is built on Radix Slider. It now supports ranges, a vertical orientation and the field API.

```tsx
// v3
<Slider value={60} step={5} onMove={v => setValue(v)} />

// v4
<Slider defaultValue={60} step={5} onValueChange={v => setValue(v)} onValueCommit={v => save(v)} />
<Slider defaultValue={[20, 60]} />
```

- `onMove(value)` → `onValueChange(value, { valid, dirty })`. The new `onValueCommit(value)` fires when a drag or key press ends.
- Pass an array to `value` / `defaultValue` for a range slider.
- `animateTooltip`: removed. The tooltip is now a CSS-only label on the thumb.
- `globalEventsTarget`: removed. Dragging uses pointer capture.
- `min`, `max`, `minValue`, `maxValue`, `step`, `tooltipEnabled` and `parseTitle` are unchanged.
- New: `orientation`, `required`, `invalid` and `onValidate`.

### `CodeField`

`CodeField` uses the field API. The number of cells is now set with `length`.

```tsx
// v3
<CodeField size={4} value={code} onChange={({ value }) => setCode(value)} />

// v4
<CodeField length={4} separator value={code} onValueChange={value => setCode(value)} />
```

- `size` → `length` (`size` is now the control size).
- `onChange({ value, valid })` → `onValueChange(value, { valid, dirty })`.
- `id` now goes on the first cell, so a label focuses it. `name` stays on the hidden input.
- New: `separator` adds a divider in the middle (`true`) or at a given index (a number).
- Cells are now `type="text"` with `inputMode="numeric"` and `autocomplete="one-time-code"`. v3 used `type="tel"`.

### `ColorField`

The menu is now a Radix Popover. Opening and closing follow the `open` / `onOpenChange` pattern.

```tsx
// v3
<ColorField
  value={color}
  trigger="focus"
  presets={presets}
  onChange={({ value }) => setColor(value)}
  onToggle={({ opened }) => setOpened(opened)}
/>

// v4
<ColorField
  value={color}
  openOnFocus
  presets={presets}
  onValueChange={value => setColor(value)}
  onOpenChange={open => setOpen(open)}
/>
```

- `onChange({ value, valid })` → `onValueChange(value, { valid, dirty })`.
- `opened` → `open` / `defaultOpen`, and `onToggle({ opened })` → `onOpenChange(open)`.
- `trigger="focus"` → `openOnFocus`. The other `trigger` values are removed: the popover opens from the chevron button or the swatch.
- `autoFocus` no longer opens the menu. Use `defaultOpen` instead.
- `animateMenu`, `dismissOptions`, `globalEventsTarget` and the Dropdown props (`placement`, `floatingOptions`…) are removed. `container` is kept.
- `children`: removed. Use `renderMenuContent` to add content to the menu.
- `name` now goes on a hidden input that always holds the raw value. In v3 it was on the visible input, which could contain a preset's title instead of the value.
- `presets`, `presetsLabel`, `renderMenuContent` and `format` are unchanged. `format` now also accepts `"hsl"`.
- New: `size`, and the accessible labels `toggleLabel`, `hueLabel`, `alphaLabel` and `saturationLabel`.

### `DateField` → `DatePicker`

`DateField` is renamed `DatePicker`. Its trigger is now a `<button>` that opens a Radix Popover with a `Calendar` and an optional time input.

```tsx
// v3
<DateField
  value={date}
  placeholder="Pick a date"
  onChange={({ value, valid }) => setDate(value)}
  onToggle={({ opened }) => setOpened(opened)}
/>

// v4
<DatePicker
  value={date}
  time
  locale="en-GB"
  placeholder="Pick a date"
  onValueChange={(value, { valid, dirty }) => setDate(value)}
  onOpenChange={open => setOpen(open)}
/>
```

- `onChange({ value, valid })` → `onValueChange(value: Date | null, { valid, dirty })`. Clearing the field sends `null`.
- `time` now defaults to `false` (it was `true`). Add `time` to keep the time input.
- `parseTitle(value, { time, isValue })` → `formatValue(value, { time, locale })`. The default format now uses `Intl.DateTimeFormat`, with a 2-digit day and month.
- `parseValue`: removed. Transform the date in `onValueChange`.
- `opened` → `open` / `defaultOpen`, and `onToggle({ opened })` → `onOpenChange(open)`.
- `autoFocus` no longer opens the menu. Use `defaultOpen` instead.
- `trigger`, `animateMenu` and the Dropdown props are removed. `container` is kept.
- `children` now render inside the popover, below the calendar.
- `name` now goes on a hidden input whose value is the ISO date string. In v3 it held the formatted text.
- `placeholder`, `timePlaceholder`, `min`, `max`, `monthNames`, `weekDaysNames`, `clearable` and `parseTime` are unchanged.
- New: `locale`, `weekStartsOn`, `fixedWeeks`, `size`, `clearLabel`, `timeLabel`, `previousMonthLabel` and `nextMonthLabel`.

### `Calendar`

The selected date now follows the `value` / `defaultValue` pattern, and the displayed month can be controlled.

```tsx
// v3
<Calendar active={date} onSelect={d => setDate(d)} />

// v4
<Calendar value={date} onValueChange={d => setDate(d)} />
```

- `active` → `value` / `defaultValue` (`Date | null`), and `onSelect(date)` → `onValueChange(date)`.
- With no value, no day is selected. v3 selected today; v4 only marks it with `aria-current="date"`.
- The grid shows only the weeks the month needs (v3 always showed 6). Use `fixedWeeks` to keep 6 rows.
- The default `weekDaysNames` changed from `Mon`, `Tue`, `Wen`… to `Mo`, `Tu`, `We`…. With `locale`, day and month names are generated for you.
- New: `month` / `defaultMonth` / `onMonthChange`, `locale`, `weekStartsOn` (default `1`, Monday, as in v3), `autoFocus`, `previousMonthLabel`, `nextMonthLabel`, and grid keyboard navigation.
- `min`, `max`, `disabled` and `monthNames` are unchanged.

## Menus and overlays

### `Dropdown` → `DropdownMenu` (or `Popover`)

`Dropdown`, `DropdownToggle`, `DropdownMenu`, `DropdownItem` and `DropdownGroup` become the `DropdownMenu.*` namespace, built on Radix Dropdown Menu. It handles keyboard navigation, focus, ARIA and positioning. For a floating panel with arbitrary content (a v3 `Dropdown` that wasn't a menu), use `Popover.*` instead.

```tsx
// v3
<Dropdown trigger="hover" placement="top-end" container="body" onToggle={({ opened }) => {}}>
  <DropdownToggle><Tag>Open me</Tag></DropdownToggle>
  <DropdownMenu>
    <DropdownGroup title="Paywall">
      <DropdownItem><a onClick={onEdit}>Edit</a></DropdownItem>
    </DropdownGroup>
  </DropdownMenu>
</Dropdown>

// v4
<DropdownMenu.Root trigger="hover" onOpenChange={open => {}}>
  <DropdownMenu.Trigger asChild>
    <Button variant="outline">Open me</Button>
  </DropdownMenu.Trigger>
  <DropdownMenu.Content side="top" align="end" container="body">
    <DropdownMenu.Group>
      <DropdownMenu.Label>Paywall</DropdownMenu.Label>
      <DropdownMenu.Item onSelect={onEdit}>Edit</DropdownMenu.Item>
    </DropdownMenu.Group>
  </DropdownMenu.Content>
</DropdownMenu.Root>

// v4, custom content
<Popover.Root>
  <Popover.Trigger asChild><Button variant="outline">Pick a date</Button></Popover.Trigger>
  <Popover.Content><Calendar /></Popover.Content>
</Popover.Root>
```

- `opened` → `defaultOpen` (v3 only read `opened` as the initial state), or `open` for a controlled menu.
- `trigger="click" | "hover" | "manual"` is unchanged, on `DropdownMenu.Root`. With `"manual"`, drive the menu with `open`. With `"hover"`, the new `closeDelay` (default `100` ms) sets the close delay.
- `container` moves to `DropdownMenu.Content`. It accepts a selector, an `Element` or a `DocumentFragment`, but no longer a `ReactElement`.
- `DropdownToggle` → `DropdownMenu.Trigger`, which renders its own `<button>`: add `asChild` to keep your element. `a11yEnabled` is removed: ARIA is always handled.
- `DropdownItem` (an `<li>` around an `<a onClick>`) → `DropdownMenu.Item` with `onSelect`. For a link, use `<DropdownMenu.Item asChild><a href="…">…</a></DropdownMenu.Item>`.
- `DropdownGroup title="…"` → `DropdownMenu.Group` with a `DropdownMenu.Label`. Separate groups with `DropdownMenu.Separator`.
- `activeItem`, `onActiveItemChange` and `setActiveItem()`: removed. Radix tracks the highlighted item; style it with `data-highlighted`.
- `id` / `className` on `Dropdown`: `Root` renders no element. Put `className` on `Trigger` or `Content`.
- `useDropdown()` / `DropdownContext` → `useDropdownMenu()` / `DropdownMenuContext`: `{ opened, disabled, open, close, toggle, setOpened, trigger }`. The floating-ui values (`x`, `y`, `refs`, `getReferenceProps`…) are gone.
- New parts: `CheckboxItem`, `RadioGroup` / `RadioItem`, `Shortcut` and `Sub` / `SubTrigger` / `SubContent`, plus `inset` and `variant="destructive"` on `Item`.
- `Popover` has no `trigger` modes and no `disabled` prop. Its `container` only accepts an `Element` or a `DocumentFragment`.

### `SelectField` → `Combobox` or `Select`

v3's `SelectField` was a searchable select with a text input. Its v4 equivalent is `Combobox.Root`, which keeps almost all the v3 props: `options`, `multiple`, groups, tags, search, arbitrary items and infinite loading. The new `Select.*`, built on Radix Select, is for simple single-value pickers with string values, like v3's `searchable={false}` selects.

```tsx
// v3
<SelectField
  placeholder="Type a name"
  value={value}
  options={[{ title: 'Item 1', value: 'item-1' }, { title: 'Group', options: [...] }]}
  parseTitle={o => o?.title ?? o}
  parseValue={o => o?.value ?? o}
  onSearch={search => api.find(search)}
  onChange={({ value, valid }) => setValue(value)}
/>

// v4: search, multiple values, tags, free text
<Combobox.Root
  placeholder="Type a name"
  value={value}
  options={[{ title: 'Item 1', value: 'item-1' }, { title: 'Group', options: [...] }]}
  onSearch={search => api.find(search)}
  onValueChange={(value, { valid, dirty }) => setValue(value)}
/>

// v4: simple single select
<Select.Root value={period} onValueChange={setPeriod}>
  <Select.Trigger>
    <Select.Value placeholder="Choose a period" />
  </Select.Trigger>
  <Select.Content>
    <Select.Item value="monthly">Monthly</Select.Item>
    <Select.Item value="yearly">Yearly</Select.Item>
  </Select.Content>
</Select.Root>
```

**`Combobox.Root`**

- Unchanged: `options`, `multiple`, `allowArbitraryItems`, `clearable`, `searchable`, `searchMinCharacters`, `searchThreshold`, `toggleClick`, `noOptionsEnabled`, `noOptionsLabel`, `hasMore`, `onLoadMore`, `loadingMoreLabel`, `noMoreOptionsEnabled`, `noMoreOptionsLabel`, `parseTitle` (same flags), `parseValue`, `placeholder`, `name`, `required`, `disabled` and `autoFocus`. `onSearch` can now also return its results synchronously.
- `value` now holds parsed values (what `parseValue` returns), not option objects.
- The default `parseTitle` and `parseValue` read `{ title, value }` objects, so you can drop the usual v3 boilerplate shown above.
- `onValidate(value, { required, multiple })` → `onValidate(value, { required, dirty, multiple })`.
- `fieldId` → `id`, set on the `<input>`.
- `ref` points at the `<input>`. Extra props (`data-*`, `aria-*`…) go on the `<input>` too; only `className` and `style` go on the wrapper.
- With `name`, one hidden input is rendered per selected value (objects are serialized with `JSON.stringify`).
- `renderField`: removed. `renderValue(option)` customizes how the selected value is displayed.
- `animateMenu` and `keyboardHandler`: removed. Keyboard navigation is built in.
- New: `size`, `open` / `defaultOpen` / `onOpenChange`, `container` (an `Element` or `DocumentFragment`) and `clearLabel`.

**`Select`**

- `options` → `Select.Item` children. Their `value` must be a non-empty string. Groups → `Select.Group` with a `Select.Label`, and `Select.Separator`.
- `placeholder` → `<Select.Value placeholder>`. `size` goes on `Select.Trigger`.
- `value`, `defaultValue`, `onValueChange`, `onValidate`, `invalid`, `required`, `disabled`, `name` and `open` / `onOpenChange` go on `Select.Root`.
- `hasMore`, `onLoadMore`, `loadingMoreLabel`, `noMoreOptionsEnabled` and `noMoreOptionsLabel` go on `Select.Content`, along with `container`.
- New: `Select.Pagination`, placed inside `Select.Content`, shows page buttons instead of infinite loading (`total`, `pageSize`, `page` / `defaultPage`, `onPageChange`, `summary`).
- `Select` has no `multiple`, search, arbitrary items or `clearable`: use `Combobox.Root` for those.

### `Modal`, `ModalControl` → `Dialog`

`Modal`, `ModalControl` and `useModal()` become `Dialog.*`, built on Radix Dialog. `Dialog.Root` holds the open state, so `ModalControl` is no longer needed.

```tsx
// v3
const modalRef = useRef<ModalRef>(null);

<Button onClick={() => modalRef.current?.open()}>Open me</Button>
<Modal ref={modalRef} className="panel" onToggle={({ opened }) => {}}>
  Content
  <Button onClick={() => modalRef.current?.close()}>Close me</Button>
</Modal>

// v4
<Dialog.Root onOpenChange={open => {}}>
  <Dialog.Trigger asChild><Button>Open me</Button></Dialog.Trigger>
  <Dialog.Content variant="panel">
    <Dialog.Header>
      <Dialog.Title>Settings</Dialog.Title>
      <Dialog.Description>Optional description</Dialog.Description>
    </Dialog.Header>
    <Dialog.Body>Content</Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close asChild><Button>Close me</Button></Dialog.Close>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog.Root>
```

- `ref.open()` / `close()` / `toggle()` → `Dialog.Trigger`, `Dialog.Close`, a controlled `open`, or `useDialog()` from inside `Dialog.Root`.
- `ModalControl` + `useModal()` / `ModalContext` → wrap the opener and the content in `Dialog.Root` and use `useDialog()` / `DialogContext`.
- `contentRef`, `wrapperRef` and `closeButtonRef`: removed. `ref` on `Dialog.Content` is the dialog element.
- `closable` moves to `Dialog.Content` (default `true`). `closable={false}` hides the close button and blocks Escape and outside clicks. v3 didn't close on Escape; v4 does when the dialog is closable.
- `disabled` stays on `Dialog.Root`.
- `className="panel"` → `variant="panel"`. There is also a new `variant="fullscreen"`; the default is a centered 440px dialog.
- Structure your content with `Header` (`Title` and `Description`), `Body` and `Footer`. Radix expects a `Dialog.Title` for accessibility. For confirmations, pass `role="alertdialog"` to `Dialog.Content`.

### `Tooltip`

The single v3 component becomes `Tooltip.Provider`, `Tooltip.Root`, `Tooltip.Trigger`, `Tooltip.Content` and `Tooltip.Arrow`, built on Radix Tooltip. `Tooltip.Simple` keeps the v3 one-liner shape.

```tsx
// v3
<Tooltip text="Copy link" placement="bottom" trigger="click" onToggle={({ opened }) => {}}>
  <Button>Share</Button>
</Tooltip>

// v4
<Tooltip.Simple text="Copy link" side="bottom" trigger="click" onOpenChange={open => {}}>
  <Button>Share</Button>
</Tooltip.Simple>

// v4, compound
<Tooltip.Root trigger="click">
  <Tooltip.Trigger asChild><Button>Share</Button></Tooltip.Trigger>
  <Tooltip.Content side="bottom">Copy link</Tooltip.Content>
</Tooltip.Root>
```

- `text` is still `text` on `Tooltip.Simple`, and the children of `Tooltip.Content` in the compound form.
- `trigger="hover" | "click" | "manual"` and `disabled` are unchanged.
- `ref.open()` / `close()` / `toggle()` → `open` / `onOpenChange`, or `useTooltip()` from inside `Tooltip.Root`. `ref` now points at the content element.
- `ref.update()` → `updatePositionStrategy="always"`, which repositions the tooltip on every frame.
- Tooltips now have an arrow; `arrow={false}` removes it.
- `Tooltip.Provider` shares `delayDuration` / `skipDelayDuration` across tooltips. It is optional.

## Display and feedback

### `Button` (+ `IconButton`)

Variants and sizes are now props. **The default variant changed**: v3 buttons with no class were gray, v4 buttons with no `variant` are `primary`.

```tsx
// v3
<Button>Cancel</Button>
<Button className="danger" disabled={saving} onClick={remove}>
  <span>Delete</span>{ saving && <Spinner className="small" /> }
</Button>

// v4
<Button variant="secondary">Cancel</Button>
<Button variant="destructive" loading={saving} onClick={remove}>Delete</Button>
<IconButton variant="ghost" size="1" aria-label="More"><Icons.Ellipsis /></IconButton>
```

| v3 | v4 |
| --- | --- |
| no class | `variant="secondary"` |
| `className="primary"` | `variant="primary"` (the default) |
| `className="subtle"` | `variant="ghost"` |
| `className="danger"` | `variant="destructive"` |
| `className="success"`, `"warning"` | removed, with no equivalent |

- New variants: `outline` and `link`.
- New: `size` (`"1"` to `"4"`), and `loading`, which shows a `Spinner`, sets `aria-busy` and blocks `onClick`.
- **The default `type` is now `"button"`.** Add `type="submit"` to submit buttons in forms.
- `IconButton` is a square `Button` with the same props. `getButtonClassName({ variant, size, className })` gives button styles to other elements.

### `Badge`

```tsx
// v3
<Badge className="primary">12</Badge>

// v4
<Badge variant="solid">12</Badge>
```

- `className="primary"` → `variant="solid"`. No class → `variant="default"`.
- `className="danger" | "warning" | "success"` → `variant="danger" | "warning" | "success"`. These are now tinted (subtle background and border) instead of solid.
- New variants: `outline` and `info`. `tag` → `asChild`.

### `Tag`

```tsx
// v3
<Tag className="primary" onDelete={() => remove(item)}>{ item }</Tag>

// v4
<Tag onRemove={() => remove(item)}>{ item }</Tag>
```

- `onDelete()` → `onRemove(e)`. The remove control is now a `<button>`, labelled with the new `removeLabel` prop (default `Remove <children>`).
- `className="primary" | "danger" | "warning" | "success"`: removed. Use `Badge` variants for colored labels.
- `tag` → `asChild`.

### `Spinner`

`Spinner` is now an inline `<svg>` colored with `currentColor`.

```tsx
// v3
<Spinner className="primary small" />

// v4
<Spinner size={16} className="text-success" />
```

- `className="small"` → `size` (a number in pixels, default `16`).
- Color classes (`primary`, `warning`, `danger`, `success`): removed. Set a text color.
- Inside a `Button`, use its `loading` prop.

### `Alert`

`Alert` is now made of parts: `Alert.Root`, `Alert.Icon`, `Alert.Title`, `Alert.Description` and `Alert.Close`. Clicking the alert no longer dismisses it: only `Alert.Close` does.

```tsx
// v3
<Alert className="success" title="Saved" icon={<Check />} onDismiss={onDismiss}>
  Your changes were saved.
</Alert>

// v4
<Alert.Root variant="success" onDismiss={onDismiss}>
  <Alert.Icon />
  <Alert.Title>Saved</Alert.Title>
  <Alert.Description>Your changes were saved.</Alert.Description>
  <Alert.Close />
</Alert.Root>
```

- `className="primary" | "success" | "warning" | "danger"` → `variant="info" | "success" | "warning" | "danger"`, or `"default"`. `primary` is now `info`.
- `title` → `<Alert.Title>`, children → `<Alert.Description>`, `icon` → `<Alert.Icon>`. With no children, `Alert.Icon` shows the variant's icon.
- The close button is no longer rendered automatically. Add `<Alert.Close />`.
- `lifespan`, `index` and `onDismiss` are unchanged. New: `open` / `defaultOpen` / `onOpenChange`, and `useAlert()` for custom close buttons.

### `Alerts`, `AlertsControl`, `useAlerts`

`useAlerts()` still returns `{ alerts, add, dismiss }`. `Alerts` now builds each alert from the `Alert.*` parts, with an icon and a close button.

```tsx
// v3
add({ type: 'primary', title: 'Heads up', content: 'Content', duration: 5000 });
<Alerts animateAlert={slideInDownMenu} icons={{ primary: <InfoIcon /> }} />

// v4
add({ variant: 'info', title: 'Heads up', content: 'Content', duration: 5000 });
<Alerts icons={{ info: <InfoIcon /> }} />
```

- `type` still works as an alias of the new `variant`, but `primary` is now `info`, including in the `icons` keys.
- New alert fields: `dismissible` (default `true`), `icon: false` and any `Alert.Root` prop. `add()` now keeps the `id` you provide.
- The `AlertsControl` and `Alerts` refs are removed: use `useAlerts()`.

### `Toast`

In v3, `Toast` was a single unstyled box. In v4 it is built on Radix Toast: `Toast.Provider`, `Toast.Viewport`, `Toast.Root`, `Toast.Icon`, `Toast.Title`, `Toast.Description`, `Toast.Action` and `Toast.Close`. A `Toast.Root` must be inside a `Toast.Provider` (or `ToastsControl`), and it renders into a `Toast.Viewport`.

```tsx
// v3
<Toast lifespan={5000} onDismiss={onDismiss}>Offer archived</Toast>

// v4
<Toast.Provider>
  <Toast.Root duration={5000} variant="success" onOpenChange={open => !open && onDismiss()}>
    <Toast.Icon />
    <Toast.Title>Offer archived</Toast.Title>
    <Toast.Action altText="Undo archive">Undo</Toast.Action>
    <Toast.Close />
  </Toast.Root>
  <Toast.Viewport position="bottom-right" />
</Toast.Provider>
```

- `lifespan` → `duration`. For a persistent toast, use `duration={Infinity}`.
- `onDismiss(index)` → `onOpenChange(open)`. `index` is removed.
- `pausable`: removed. Toasts always pause on hover and focus.
- Clicking a toast no longer dismisses it. Use `Toast.Close`, or swipe it.
- The countdown bar is removed.

### `Toasts`, `ToastsControl`, `useToasts`

`useToasts()` still returns `{ toasts, add, dismiss }`. `Toasts` now renders the viewport and positions itself.

```tsx
// v3
add({ content: 'Content', duration: 5000 });
<Toasts animateToast={slideInDownMenu} style={{ position: 'fixed', bottom: 0, right: 0 }} />

// v4
add({ variant: 'success', title: 'Offer archived', content: 'Content', action: { label: 'Undo', altText: 'Undo archive', onClick: undo } });
<Toasts position="bottom-right" />
```

- **Toasts now close by themselves.** In v3, a toast with no `duration` stayed open. In v4 it uses the provider's `duration` (5 seconds by default). Pass `duration: 0` for a persistent toast.
- New toast fields: `title`, `variant`, `action` (`{ label, altText, onClick }`), `dismissible` (default `true`), `icon: false` and any `Toast.Root` prop.
- `Toasts` takes `position`, `hotkey`, `label` and `icons`. `ToastsControl` takes `duration`, `swipeDirection`, `swipeThreshold` and `label`.
- The `ToastsControl` and `Toasts` refs are removed: use `useToasts()`.

### `Card`

`Card` is now `Card.Root` with `Card.Header`, `Card.Title`, `Card.Description`, `Card.Content` and `Card.Footer`. `Card.Root` has no padding of its own: the parts do.

```tsx
// v3
<Card>This is a card</Card>

// v4
<Card.Root>
  <Card.Header>
    <Card.Title>Billing</Card.Title>
    <Card.Description>Last 30 days</Card.Description>
  </Card.Header>
  <Card.Content>This is a card</Card.Content>
  <Card.Footer><Button variant="ghost" size="1">Manage</Button></Card.Footer>
</Card.Root>
```

- `className="with-list"`: removed. Put a `Table.Root` directly inside `Card.Root`.
- `tag` → `asChild`.

### `List` → `Table`

`List` is now `Table`, with table-like parts. `ListColumn` no longer registers columns: pass `columns`, or write the header yourself.

```tsx
// v3
<List onOrder={setOrder}>
  <ListColumn id="name">Name</ListColumn>
  <ListColumn id="age" orderable={false}>Age</ListColumn>
  <ListItem><ListCell>John</ListCell><ListCell>25</ListCell></ListItem>
</List>

// v4
<Table.Root order={order} onOrder={setOrder}>
  <Table.Header>
    <Table.Row>
      <Table.ColumnHeaderCell column="name">Name</Table.ColumnHeaderCell>
      <Table.ColumnHeaderCell column="age" orderable={false} numeric>Age</Table.ColumnHeaderCell>
    </Table.Row>
  </Table.Header>
  <Table.Body>
    <Table.Row><Table.Cell>John</Table.Cell><Table.Cell numeric>25</Table.Cell></Table.Row>
  </Table.Body>
</Table.Root>

// v4, shorthand (unchanged)
<Table.Root columns={['Name', 'Age']}>
  <Table.Row item={['John', 25]} />
</Table.Root>
```

- `List` → `Table.Root`. `columns`, `order` and `onOrder({ column, asc })` are unchanged. New: `defaultOrder` and `orderable`.
- `ListColumn id` → `Table.ColumnHeaderCell column`, inside `Table.Header > Table.Row`.
- `ListItem` → `Table.Row` (`item` is unchanged; new `selected` prop). `ListCell` → `Table.Cell` (new `numeric` prop).
- Without `columns`, rows are no longer wrapped in a `<tbody>`: use `Table.Body`.
- `useList()` / `ListContext` → `useTable()` / `TableContext`.
- The new `Pagination.*` namespace adds pagination controls under a table.

## Navigation

### `BreadCrumb`, `BreadCrumbItem` → `Breadcrumb`

The component is renamed `Breadcrumb` (lowercase c) and renders a `<nav><ol>` with separators between items.

```tsx
// v3
<BreadCrumb maxItems={2}>
  <BreadCrumbItem tag="a" href="/">Home</BreadCrumbItem>
  <BreadCrumbItem>Paywalls</BreadCrumbItem>
</BreadCrumb>

// v4
<Breadcrumb.Root maxItems={2}>
  <Breadcrumb.Item href="/">Home</Breadcrumb.Item>
  <Breadcrumb.Item>Paywalls</Breadcrumb.Item>
</Breadcrumb.Root>
```

- `tag="a"` → pass `href` (renders an `<a>`), or `asChild` for router links.
- `items`, `maxItems` and `filterItem` are unchanged.
- An item's `className` now applies to its link or text, not to the `<li>`.
- New: `separator` and `ellipsisLabel` on `Breadcrumb.Root`, and `current` on `Breadcrumb.Item` (`true` by default on the last item).

### `Tabs`, `Tab` → `Tabs`

`Tabs` is now built on Radix Tabs. Tabs are made of `Tabs.List`, `Tabs.Trigger` and `Tabs.Content`, linked by a string `value`, instead of `<Tab title>` elements. The `tabs` prop still works.

```tsx
// v3
<Tabs active={0} onToggle={setIndex}>
  <Tab title="Overview">Overview content</Tab>
  <Tab title="Settings" disabled>Settings content</Tab>
</Tabs>

// v4
<Tabs.Root defaultValue="overview" onValueChange={setValue}>
  <Tabs.List>
    <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
    <Tabs.Trigger value="settings" disabled>Settings</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="overview">Overview content</Tabs.Content>
  <Tabs.Content value="settings">Settings content</Tabs.Content>
</Tabs.Root>
```

- `active` / `onToggle(index)` still work with the `tabs` prop. With children, they only work if trigger values are `"0"`, `"1"`…; otherwise use `value` / `defaultValue` / `onValueChange`.
- `filterTab`: removed.
- New: `variant="line" | "segmented"` and `useTabs()`.

### `Stepper`, `Step` → `Stepper`

`Stepper` is now `Stepper.Root` (an `<ol>`) and `Step` is now `Stepper.Step` (an `<li>`).

```tsx
// v3
<Stepper active={1}>
  <Step title="Account">Create your account</Step>
  <Step title="Billing">Add a card</Step>
</Stepper>

// v4
<Stepper.Root active={1}>
  <Stepper.Step title="Account">Create your account</Stepper.Step>
  <Stepper.Step title="Billing">Add a card</Stepper.Step>
</Stepper.Root>
```

- Step `status` values: `"completed" | "active" | "none"` → `"done" | "current" | "upcoming"`.
- `steps`, `active` and `icon` are unchanged. `active` now defaults to `0`.
- Extra props now go on the `<ol>` (v3 had two wrapper `<div>`s).

## Brand and icons

### Logos

The v3 logo components (`PooolLogo`, `AccessLogo`… `JuniperoLogo`) are still exported, but most now render the v4 logos: a gradient mark and the product name. They take a `size` prop instead of SVG props.

```tsx
// v3
<AccessLogo width={135} height={30} />
<PooolIconLogo className="logo" />

// v4
<Logo.Lockup product="access" size={30} />
<Logo.Mark product="poool" size={48} />
```

- `width` / `height` / `viewBox` / `fill` → `size`: the mark height for lockups (default `40`), and the mark size for icon logos (default `64`).
- `PooolCutoutLogo`, `PooolCompactLogo` and `PooolCompactCutoutLogo` are now aliases of `PooolLogo`, and `PooolCutoutIconLogo` of `PooolIconLogo`.
- `SubscribeLogo` and `ConnectLogo` are unchanged.
- New: `Logo.Mark`, `Logo.Lockup`, `Logo.Wordmark` and `Logo.Fold`, and the `KonquerorLogo` and `DarwinLogo` components.

### Icons

Icons are no longer top-level exports. They are in the `Icons` namespace, as a new 24×24 stroke set colored with `currentColor`, with a `size` prop (default `16`).

```tsx
// v3
import { Remove, ArrowDown } from '@junipero/react';

// v4
import { Icons } from '@junipero/react';

<Icons.X />
<Icons.ChevronDown />
```

| v3 | v4 |
| --- | --- |
| `Arrows` | `Icons.ChevronsUpDown` |
| `Remove` | `Icons.X` |
| `ArrowLeft`, `ArrowRight` | `Icons.ChevronLeft`, `Icons.ChevronRight` |
| `ArrowUp`, `ArrowDown` | `Icons.ChevronUp`, `Icons.ChevronDown` (`Icons.ArrowUp` / `Icons.ArrowDown` now draw actual arrows) |
| `Time` | `Icons.Clock` |
| `Check` | `Icons.Check` |

## Canvas, graph and drag & drop

### `InfiniteCanvas` → `InfiniteCanvas.Root`

The root keeps all its v3 props (`initialZoom`, `initialOffsetX`, `initialOffsetY`, `minZoom`, `maxZoom`, `center`, `centerMargin`, `padding`, `cursorMode`, `fitAbsolute`, `background`, `overlay`, `globalEventsTarget`, `onZoom` and `onPan`). Its imperative methods moved from `ref` to a new `apiRef` prop.

```tsx
// v3
const canvasRef = useRef<InfiniteCanvasRef>(null);

<InfiniteCanvas ref={canvasRef} overlay={<InfiniteCanvasZoom />}>
  { children }
</InfiniteCanvas>

canvasRef.current?.fitIntoView(200);

// v4
const canvasRef = useRef<InfiniteCanvasApi>(null);

<InfiniteCanvas.Root apiRef={canvasRef} overlay={<InfiniteCanvas.Zoom className="absolute right-8 bottom-8" />}>
  { children }
</InfiniteCanvas.Root>

canvasRef.current?.fitIntoView(200);
```

- `ref` (`InfiniteCanvasRef`) → `apiRef` (`InfiniteCanvasApi`). `zoom`, `offsetX`, `offsetY`, `mouseX`, `mouseY`, `fitIntoView`, `setZoom`, `zoomIn`, `zoomOut`, `getCursorPosition`, `panTo`, `panAndZoomTo` and `centerOn` are unchanged. `ref` now gives the root `<div>`.
- `innerRef`, `contentRef` and `backgroundRef`: removed. Inside the canvas, `useInfiniteCanvas()` gives `getRoot()` and `getContent()`.
- `background.fill` now defaults to `currentColor` (the theme's `border` color) instead of `var(--dots-color)`.
- The `cursor-mode-*` and `panning` classes → `data-cursor-mode` and `data-panning` attributes.
- New: `InfiniteCanvas.Marquee`, a rectangle selection rendered in `overlay`. It selects children with a `data-marquee-id` attribute (`value`, `onValueChange`, `filter`, `threshold`, `selector`, `getId`…).

### `InfiniteCanvasZoom` → `InfiniteCanvas.Zoom`

v3's zoom control was a single dropdown showing the zoom percentage. `InfiniteCanvas.Zoom` is a toolbar with a zoom out button, the percentage dropdown, a zoom in button and a fit into view button. Every part is also exported, so you can build your own toolbar.

```tsx
// v3
<InfiniteCanvasZoom fitIntoViewText="Ajuster" zoomInText="Zoomer">
  <DropdownItem><a onClick={fitWidth}>Fit page width</a></DropdownItem>
</InfiniteCanvasZoom>

// v4
<InfiniteCanvas.Zoom
  menu={(
    <>
      <InfiniteCanvas.ZoomMenuFitIntoView>Ajuster</InfiniteCanvas.ZoomMenuFitIntoView>
      <DropdownMenu.Item onSelect={fitWidth}>Fit page width</DropdownMenu.Item>
      <DropdownMenu.Separator />
      <InfiniteCanvas.ZoomMenuSetZoom zoom={2} />
      <InfiniteCanvas.ZoomMenuSetZoom zoom={1} />
      <InfiniteCanvas.ZoomMenuSetZoom zoom={0.5} />
      <DropdownMenu.Separator />
      <InfiniteCanvas.ZoomMenuZoomIn>Zoomer</InfiniteCanvas.ZoomMenuZoomIn>
      <InfiniteCanvas.ZoomMenuZoomOut />
    </>
  )}
/>

// v4, custom toolbar
<InfiniteCanvas.Controls>
  <InfiniteCanvas.ZoomOut />
  <InfiniteCanvas.ZoomIn />
  <InfiniteCanvas.ControlsSeparator />
  <InfiniteCanvas.FitIntoView />
</InfiniteCanvas.Controls>
```

- `fitIntoViewText`, `zoomInText`, `zoomOutText`, `zoom200Text`, `zoom100Text` and `zoom50Text`: removed. Pass a custom `menu`, and set the labels as children of the `ZoomMenu*` items.
- `children` are now appended to the toolbar, after a separator. In v3 they were appended to the menu: put menu items in `menu`, which replaces the default items.
- The menu's `ref` and Dropdown props (`placement`…) are removed. Use `open` / `defaultOpen` / `onOpenChange` and `container`.
- New: `transitionDuration` (default `200`) and `size`.

### `Graph` → `Graph.*`

`Graph`, `GraphNode`, `GraphEdge`, `GraphHandle` and `GraphConnectionLine` become `Graph.Root`, `Graph.Node`, `Graph.Edge`, `Graph.Handle` and `Graph.ConnectionLine`. Their props and behavior are unchanged, except refs.

```tsx
// v3
const graphRef = useRef<GraphRef>(null);

<Graph ref={graphRef} onConnect={onConnect}>
  <GraphNode id="a" x={0} y={0}>A <GraphHandle type="source" /></GraphNode>
  <GraphNode id="b" x={320} y={60}><GraphHandle type="target" /> B</GraphNode>
  <GraphEdge source="a" target="b" arrow />
</Graph>

// v4
const graphRef = useRef<GraphApi>(null);

<Graph.Root apiRef={graphRef} onConnect={onConnect}>
  <Graph.Node id="a" x={0} y={0}>A <Graph.Handle type="source" /></Graph.Node>
  <Graph.Node id="b" x={320} y={60}><Graph.Handle type="target" /> B</Graph.Node>
  <Graph.Edge source="a" target="b" arrow />
</Graph.Root>
```

- `Graph` `ref` (`GraphRef`) → `apiRef` (`GraphApi`: `store`, `getBounds` and `toGraphPoint`). `ref` now gives the root `<div>`.
- `GraphNode`, `GraphEdge` and `GraphHandle` refs now give their DOM element. Read a node's position from the store (`useGraphSelector` or `apiRef.current.store.nodes`), and whether it moves from `onMoveStart` / `onMoveEnd`.
- `noDragSelector` now matches `[data-slot="graph-handle"]` instead of `.junipero.graph-handle`. In a custom selector, use `.j-graph-handle` or `[data-slot="graph-handle"]`. A `data-nodrag` attribute works like the `nodrag` class.
- Edge color is set with the `--stroke-color` CSS variable, and handle size with `--handle-size`.
- State classes are now attributes: `data-moving`, `data-selected`, `data-draggable` on nodes; `data-type`, `data-position` and `data-state="connecting" | "valid" | "invalid"` on handles; `data-type`, `data-line-style`, `data-animated` and `data-selected` on edges.
- New: `asChild` on `Graph.Node`.
- The path helpers (`getEdgePath`, `getBezierPath`…), the store and the hooks (`useGraph`, `useGraphNode`, `useGraphSelector`, `useGraphEdgeAnchors`) are unchanged. They are exported at the top level and as `Graph.*`. `GraphStore` is now exported as a class, not only as a type.

### `Draggable`, `Droppable`, `Moveable`

They now render their own `<div>` instead of wrapping their only child. Add `asChild` to keep the v3 behavior.

```tsx
// v3
<Draggable data={{ name }}>
  <Card>{ name }</Card>
</Draggable>

// v4
<Draggable asChild data={{ name }}>
  <Card.Root>{ name }</Card.Root>
</Draggable>
```

- The state classes are now attributes:
  - `Draggable`: `dragging` / `dragged` → `data-dragging` / `data-dragged`, and `draggable` → `data-disabled` (inverted).
  - `Droppable`: `drag-enter` / `drag-top` / `drag-bottom` → `data-over` / `data-position="before"` / `data-position="after"`.
  - `Moveable`: `moving` → `data-moving`.
- Their other props are unchanged.

### `TouchableZone`

`TouchableZone` now renders a `<button type="button">` instead of an `<a>`, and `tag` → `asChild`.

```tsx
// v3
<TouchableZone tag="a" href="#add-image">Add image</TouchableZone>

// v4
<TouchableZone asChild>
  <a href="#add-image">Add image</a>
</TouchableZone>
```

## Removed types, contexts and hooks

| v3 | v4 |
| --- | --- |
| `JuniperoRef`, `JuniperoInnerRef`, `*Ref` types | Removed: `ref` is the DOM element. `InfiniteCanvasRef` → `InfiniteCanvasApi`, `GraphRef` → `GraphApi` (with `apiRef`) |
| `SpecialComponentPropsWithRef<T>` | React's `ComponentPropsWithRef<T>` |
| `FieldContent` | `FieldValueMeta` (`{ valid, dirty }`), the second argument of `onValueChange` |
| `StateReducer`, `ReactElt`, `ReactLazy` | Removed |
| `useFieldControl`, `FieldControlContext` | `useField`, `FieldContext` (and the new `useFieldState`) |
| `useDropdown`, `DropdownContext` | `useDropdownMenu`, `DropdownMenuContext` |
| `useModal`, `ModalContext` | `useDialog`, `DialogContext` |
| `useList`, `ListContext` | `useTable`, `TableContext` |
| `useAlerts`, `AlertsContext`, `useToasts`, `ToastsContext` | Unchanged. Their values are no longer optional |
| `useInfiniteCanvas`, `useInfiniteCanvasCursor` | Unchanged. The context adds `cursorMode`, `globalEventsTarget`, `getRoot`, `getContent` and `getView` |
| `useGraph`, `useGraphNode`, `useGraphSelector`, `useGraphEdgeAnchors`, `GraphContext`, `GraphNodeContext` | Unchanged |
| `Transition`, `TRANSITION_STATE_*` | Moved to `@junipero/transitions` |
| `InfiniteCanvasProps`, `GraphProps` and other `*Props` of compound components | `InfiniteCanvasRootProps`, `GraphRootProps`, `DialogContentProps`… (one type per part) |
