import { useState } from 'react';
import { action } from 'storybook/actions';

import Button from '../Button';
import * as Field from '../Field';
import * as Select from '.';

export default { title: 'react/Select' };

const Periods = (props: Select.SelectRootProps & {
  size?: Select.SelectTriggerProps['size'];
}) => {
  const { size, ...rest } = props;

  return (
    <Select.Root { ...rest }>
      <Select.Trigger size={size} className="w-60">
        <Select.Value placeholder="Choose a period" />
      </Select.Trigger>
      <Select.Content>
        <Select.Item value="weekly">Weekly</Select.Item>
        <Select.Item value="monthly">Monthly</Select.Item>
        <Select.Item value="quarterly">Quarterly</Select.Item>
        <Select.Item value="yearly">Yearly</Select.Item>
        <Select.Item value="custom" disabled>Custom</Select.Item>
      </Select.Content>
    </Select.Root>
  );
};

export const Basic = () => (
  <Periods onValueChange={action('onValueChange')} />
);

export const States = () => (
  <div className="flex flex-col gap-4">
    <Periods />
    <Periods defaultValue="monthly" />
    <Periods invalid defaultValue="monthly" />
    <Periods disabled />
    <Periods disabled defaultValue="monthly" />
  </div>
);

export const Open = () => (
  <div className="h-64">
    <Periods defaultOpen defaultValue="monthly" />
  </div>
);

export const Sizes = () => (
  <div className="flex flex-col gap-4">
    <Periods size="1" />
    <Periods size="2" />
    <Periods size="3" />
    <Periods size="4" />
  </div>
);

export const WithGroups = () => (
  <Select.Root defaultValue="paywall.premium">
    <Select.Trigger className="w-60">
      <Select.Value placeholder="Choose a template" />
    </Select.Trigger>
    <Select.Content>
      <Select.Group>
        <Select.Label>Paywall</Select.Label>
        <Select.Item value="paywall.premium">Premium</Select.Item>
        <Select.Item value="paywall.metered">Metered</Select.Item>
      </Select.Group>
      <Select.Separator />
      <Select.Group>
        <Select.Label>Newsletter</Select.Label>
        <Select.Item value="newsletter.daily">Daily digest</Select.Item>
        <Select.Item value="newsletter.weekly">Weekly digest</Select.Item>
      </Select.Group>
    </Select.Content>
  </Select.Root>
);

export const Scrollable = () => (
  <Select.Root>
    <Select.Trigger className="w-60">
      <Select.Value placeholder="Choose a country" />
    </Select.Trigger>
    <Select.Content className="max-h-60">
      { Array.from({ length: 50 }).map((_, i) => (
        <Select.Item key={i} value={`item-${i + 1}`}>
          Item { i + 1 }
        </Select.Item>
      )) }
    </Select.Content>
  </Select.Root>
);

export const Controlled = () => {
  const [value, setValue] = useState('weekly');

  return (
    <div className="flex flex-col gap-2">
      <Periods value={value} onValueChange={setValue} />
      <p className="text-sm text-muted-foreground">Value: { value }</p>
    </div>
  );
};

export const WithField = () => (
  <Field.Root className="w-60" required>
    <Field.Label>Billing period</Field.Label>
    <Periods onValidate={v => v === 'monthly' || v === 'yearly'} />
    <Field.Description>Readers are charged on this period.</Field.Description>
    <Field.Message>Only monthly or yearly periods are available.</Field.Message>
  </Field.Root>
);

export const OnAForm = () => (
  <form
    className="flex items-center gap-2"
    onSubmit={e => {
      e.preventDefault();
      action('submit')(Object.fromEntries(new FormData(e.currentTarget)));
    }}
  >
    <Periods name="period" defaultValue="monthly" />
    <Button type="submit">Submit</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </form>
);

export const WithPagination = () => {
  const [items, setItems] = useState(
    Array.from({ length: 10 }).map((_, i) => `Item ${i + 1}`)
  );
  const [hasMore, setHasMore] = useState(true);

  const onLoadMore = async (page: number) => {
    action('onLoadMore')(page);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setItems(i => i.concat(
      Array.from({ length: 10 }).map((_, j) => `Item ${i.length + j + 1}`)
    ));
    setHasMore(page < 3);
  };

  return (
    <Select.Root onValueChange={action('onValueChange')}>
      <Select.Trigger className="w-60">
        <Select.Value placeholder="Choose an item" />
      </Select.Trigger>
      <Select.Content
        className="max-h-64"
        hasMore={hasMore}
        noMoreOptionsEnabled
        onLoadMore={onLoadMore}
      >
        { items.map(item => (
          <Select.Item key={item} value={item}>{ item }</Select.Item>
        )) }
      </Select.Content>
    </Select.Root>
  );
};

const fruits = [
  'Apple', 'Apricot', 'Banana', 'Blackberry', 'Blueberry', 'Cherry',
  'Coconut', 'Cranberry', 'Date', 'Dragonfruit', 'Fig', 'Grape',
  'Grapefruit', 'Guava', 'Kiwi', 'Lemon', 'Lime', 'Lychee', 'Mango',
  'Melon', 'Nectarine', 'Orange', 'Papaya', 'Passion fruit',
];

export const WithPageButtons = () => {
  const [value, setValue] = useState<string>();
  const [items, setItems] = useState(fruits.slice(0, 8));

  const onPageChange = async (page: number) => {
    action('onPageChange')(page);
    await new Promise(resolve => setTimeout(resolve, 600));
    setItems(fruits.slice((page - 1) * 8, page * 8));
  };

  return (
    <Select.Root value={value} onValueChange={setValue}>
      <Select.Trigger className="w-60">
        <Select.Value placeholder="Choose a fruit">{ value }</Select.Value>
      </Select.Trigger>
      <Select.Content>
        { items.map(item => (
          <Select.Item key={item} value={item}>{ item }</Select.Item>
        )) }
        <Select.Pagination
          total={fruits.length}
          pageSize={8}
          onPageChange={onPageChange}
        />
      </Select.Content>
    </Select.Root>
  );
};
