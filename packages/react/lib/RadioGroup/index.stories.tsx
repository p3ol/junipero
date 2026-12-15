import { useState } from 'react';
import { action } from 'storybook/actions';

import type { RadioGroupOption, RadioGroupValue } from '.';
import * as Field from '../Field';
import * as RadioGroup from '.';

export default { title: 'react/RadioGroup' };

const basicOptions: RadioGroupOption[] = [
  { title: 'Apple', value: 'apple' },
  { title: 'Pear', value: 'pear' },
  { title: 'Orange', value: 'orange' },
];

const withDescriptions: RadioGroupOption[] = [
  { title: 'Apple', value: 'apple', description: 'This is a description' },
  { title: 'Pear', value: 'pear', description: 'This is a description' },
  { title: 'Orange', value: 'orange', description: 'This is a description' },
];

export const Basic = () => (
  <RadioGroup.Root defaultValue="monthly" onValueChange={action('change')}>
    <RadioGroup.Item value="monthly">Monthly</RadioGroup.Item>
    <RadioGroup.Item value="yearly">Yearly</RadioGroup.Item>
    <RadioGroup.Item value="lifetime" disabled>Lifetime</RadioGroup.Item>
  </RadioGroup.Root>
);

export const WithOptions = () => (
  <RadioGroup.Root options={basicOptions} onValueChange={action('change')} />
);

export const WithPrimitiveOptions = () => (
  <RadioGroup.Root options={[1, 2, 3, 4, 5]} onValueChange={action('change')} />
);

export const WithDescriptions = () => (
  <RadioGroup.Root
    options={withDescriptions}
    defaultValue="orange"
    onValueChange={action('change')}
  />
);

export const Horizontal = () => (
  <RadioGroup.Root
    orientation="horizontal"
    options={basicOptions}
    onValueChange={action('change')}
  />
);

export const Disabled = () => (
  <RadioGroup.Root options={withDescriptions} defaultValue="pear" disabled />
);

export const WithOneDisabled = () => (
  <RadioGroup.Root
    options={[...basicOptions.slice(0, 2), { ...basicOptions[2], disabled: true }]}
    onValueChange={action('change')}
  />
);

export const Boxed = () => (
  <RadioGroup.Root
    className="w-80"
    variant="boxed"
    options={withDescriptions}
    onValueChange={action('change')}
  />
);

export const WithField = () => (
  <Field.Root>
    <Field.Label>Choose your favorite fruit</Field.Label>
    <RadioGroup.Root
      options={withDescriptions}
      onValidate={(value, { dirty }) => value !== 'orange' || !dirty}
      onValueChange={action('change')}
    />
    <Field.Description>You can choose between those 3 fruits.</Field.Description>
    <Field.Message>You should not choose this fruit.</Field.Message>
  </Field.Root>
);

export const Controlled = () => {
  const [value, setValue] = useState<RadioGroupValue>('orange');

  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => setValue('apple')}>change value</button>
      <RadioGroup.Root
        variant="boxed"
        className="w-80"
        options={withDescriptions}
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
};
