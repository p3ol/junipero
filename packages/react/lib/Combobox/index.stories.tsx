import { useState } from 'react';
import { action } from 'storybook/actions';

import Button from '../Button';
import * as Field from '../Field';
import * as Combobox from '.';

export default { title: 'react/Combobox' };

const OPTIONS = ['Item 1', 'Item 2', 'Item 3'];

const searchItems = async () => {
  await new Promise(resolve => setTimeout(resolve, 1000));

  return ['Item 4', 'Item 5', 'Item 6'];
};

export const Basic = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    options={OPTIONS}
    onValueChange={action('onValueChange')}
  />
);

export const States = () => (
  <div className="flex w-72 flex-col gap-4">
    <Combobox.Root placeholder="Type a name" options={OPTIONS} />
    <Combobox.Root defaultValue="Item 1" options={OPTIONS} />
    <Combobox.Root invalid defaultValue="Item 1" options={OPTIONS} />
    <Combobox.Root disabled defaultValue="Item 1" options={OPTIONS} />
  </div>
);

export const Sizes = () => (
  <div className="flex w-72 flex-col gap-4">
    <Combobox.Root size="1" placeholder="Size 1" options={OPTIONS} />
    <Combobox.Root size="2" placeholder="Size 2" options={OPTIONS} />
    <Combobox.Root size="3" placeholder="Size 3" options={OPTIONS} />
    <Combobox.Root size="4" placeholder="Size 4" options={OPTIONS} />
  </div>
);

export const Controlled = () => {
  const [value, setValue] = useState<Combobox.ComboboxValue>('item-3');

  return (
    <div className="flex w-72 flex-col gap-2">
      <Combobox.Root
        value={value}
        placeholder="Type a name"
        options={[
          { title: 'Item 1', value: 'item-1' },
          { title: 'Item 2', value: 'item-2' },
          { title: 'Item 3', value: 'item-3' },
        ]}
        onValueChange={v => setValue(v as Combobox.ComboboxValue)}
      />
      <p className="text-sm text-muted-foreground">Value: { String(value) }</p>
    </div>
  );
};

export const NotSearchable = () => (
  <Combobox.Root
    className="w-72"
    searchable={false}
    placeholder="Choose a name"
    options={OPTIONS}
  />
);

export const AutoFocused = () => (
  <Combobox.Root
    className="w-72"
    autoFocus
    placeholder="Type a name"
    options={OPTIONS}
  />
);

export const Multiple = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    multiple
    defaultValue={['Item 1', 'Item 2', 'Item 4']}
    options={[{ title: 'Group 1', options: ['Item 1', 'Item 2'] }, 'Item 3']}
  />
);

export const MultipleWithGroups = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    multiple
    defaultValue={['access.metrics']}
    options={[
      { title: 'Subscribe', options: [
        { title: 'Subscribe metrics', value: 'subscribe.metrics' },
      ] },
      { title: 'Access', options: [
        { title: 'Access metrics', value: 'access.metrics' },
      ] },
      { title: 'Engage', options: [
        { title: 'Engage metrics', value: 'engage.metrics' },
      ] },
    ]}
  />
);

export const Disabled = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    multiple
    defaultValue={['Item 1', 'Item 2']}
    disabled
    options={[{ title: 'Group 1', options: ['Item 1', 'Item 2'] }, 'Item 3']}
  />
);

export const AsyncSearch = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    options={OPTIONS}
    onSearch={searchItems}
  />
);

export const WithField = () => (
  <Field.Root className="w-72">
    <Field.Label>Item name</Field.Label>
    <Combobox.Root
      placeholder="Type a name"
      options={OPTIONS}
      onValidate={v => v === 'Item 1'}
    />
    <Field.Description>Here is a little help selecting a name</Field.Description>
    <Field.Message>Only Item 1 is allowed</Field.Message>
  </Field.Root>
);

export const MultipleWithField = () => (
  <Field.Root className="w-72" required>
    <Field.Label>Item names</Field.Label>
    <Combobox.Root
      placeholder="Type a name"
      options={OPTIONS}
      multiple
      onValidate={v => Array.isArray(v) && v.includes('Item 1')}
    />
    <Field.Description>Here is a little help selecting a name</Field.Description>
    <Field.Message>Item 1 is required</Field.Message>
  </Field.Root>
);

export const WithArbitraryValues = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    options={OPTIONS}
    allowArbitraryItems
    multiple
  />
);

export const WithArbitraryValuesAndSearch = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    options={OPTIONS}
    allowArbitraryItems
    noOptionsEnabled={false}
    onSearch={searchItems}
  />
);

export const WithOnlyArbitraryValues = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    allowArbitraryItems
    multiple
    noOptionsEnabled={false}
  />
);

export const WithClickToggle = () => (
  <Combobox.Root
    className="w-72"
    toggleClick
    placeholder="Type a name"
    options={OPTIONS}
    onValueChange={action('onValueChange')}
  />
);

export const NoEmpty = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Type a name"
    noOptionsEnabled={false}
  />
);

export const OnAForm = () => (
  <form
    className="flex w-96 items-start gap-2"
    onSubmit={e => {
      e.preventDefault();
      action('submit')(Array.from(new FormData(e.currentTarget)));
    }}
  >
    <Combobox.Root
      className="flex-1"
      name="tags"
      allowArbitraryItems
      multiple
      noOptionsEnabled={false}
    />
    <Button type="submit">Submit</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </form>
);

export const WithPagination = () => {
  const [options, setOptions] = useState(
    Array.from({ length: 10 }).map((_, i) => `Item ${i + 1}`)
  );
  const [hasMore, setHasMore] = useState(true);

  const onLoadMore = async (page: number) => {
    action('onLoadMore')(page);

    if (page <= 3) {
      await new Promise(resolve => setTimeout(resolve, 3000));

      setOptions(o => o.concat(
        Array.from({ length: 10 }).map((_, i) => `Item ${i + o.length + 1}`)
      ));
    } else {
      setHasMore(false);
    }
  };

  return (
    <Combobox.Root
      className="w-72"
      placeholder="Type a name"
      options={options}
      onValueChange={action('onValueChange')}
      onLoadMore={onLoadMore}
      hasMore={hasMore}
    />
  );
};

export const WithCustomValueRenderer = () => (
  <Combobox.Root
    className="w-72"
    placeholder="Choose a name"
    searchable={false}
    defaultValue="Item 2"
    options={OPTIONS}
    renderValue={o => (
      <span className="font-mono text-code uppercase">{ String(o) }</span>
    )}
  />
);
