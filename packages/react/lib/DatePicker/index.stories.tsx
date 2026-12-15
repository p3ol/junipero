import { useState } from 'react';
import { action } from 'storybook/actions';

import Button from '../Button';
import * as Field from '../Field';
import DatePicker from '.';

export default { title: 'react/DatePicker' };

export const Basic = () => (
  <DatePicker
    className="w-70"
    placeholder="Pick a date"
    onValueChange={action('value change')}
    onOpenChange={action('open change')}
  />
);

export const Example = () => (
  <Field.Root className="w-70">
    <Field.Label>Campaign start</Field.Label>
    <DatePicker
      locale="en-GB"
      defaultValue={new Date(2026, 11, 18)}
      onValueChange={action('value change')}
    />
  </Field.Root>
);

export const Opened = () => (
  <DatePicker
    className="w-70"
    defaultOpen
    locale="en-GB"
    defaultValue={new Date(2026, 11, 18)}
  />
);

export const Sizes = () => (
  <div className="flex w-70 flex-col gap-4">
    <DatePicker size="1" placeholder="Size 1" />
    <DatePicker size="2" placeholder="Size 2" />
    <DatePicker size="3" placeholder="Size 3" />
    <DatePicker size="4" placeholder="Size 4" />
  </div>
);

export const Disabled = () => (
  <DatePicker
    className="w-70"
    disabled
    defaultValue={new Date(2026, 11, 18)}
  />
);

export const WithTime = () => (
  <DatePicker
    className="w-70"
    time
    defaultValue={new Date(2019, 0, 1, 8, 22, 12)}
    onValueChange={action('value change')}
  />
);

export const WithValidation = () => (
  <Field.Root className="w-70" required>
    <Field.Label>Enter your birthdate</Field.Label>
    <DatePicker
      placeholder="Pick a date"
      onValidate={val => val?.getFullYear() === 2020}
      onValueChange={action('value change')}
    />
    <Field.Description>This is the date you were born.</Field.Description>
    <Field.Message>Must be in 2020.</Field.Message>
  </Field.Root>
);

export const WithMinAndMax = () => (
  <DatePicker
    className="w-70"
    defaultValue={new Date(2020, 6, 1)}
    min={new Date(2020, 0, 1)}
    max={new Date(2020, 11, 31)}
    onValueChange={action('value change')}
  />
);

export const NotClearable = () => (
  <DatePicker
    className="w-70"
    clearable={false}
    defaultValue={new Date(2026, 11, 18)}
  />
);

export const CustomFormat = () => (
  <DatePicker
    className="w-70"
    defaultValue={new Date(2026, 11, 18)}
    formatValue={value => value.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })}
  />
);

export const WithLocale = () => (
  <DatePicker
    className="w-70"
    locale="fr-FR"
    placeholder="Choisir une date"
    clearLabel="Effacer"
    previousMonthLabel="Mois précédent"
    nextMonthLabel="Mois suivant"
  />
);

export const Controlled = () => {
  const [value, setValue] = useState<Date | null>(new Date(2026, 11, 18));
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-70 flex-col gap-4">
      <DatePicker
        value={value}
        open={open}
        onValueChange={setValue}
        onOpenChange={setOpen}
      >
        <Button
          variant="outline"
          size="1"
          onClick={() => {
            setValue(new Date());
            setOpen(false);
          }}
        >
          Today
        </Button>
      </DatePicker>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open
      </Button>
    </div>
  );
};

export const InForm = () => (
  <form
    className="flex w-70 flex-col gap-4"
    onSubmit={e => {
      e.preventDefault();
      action('submit')(new FormData(e.currentTarget).get('start'));
    }}
  >
    <DatePicker name="start" defaultValue={new Date(2026, 11, 18)} />
    <div className="flex gap-2">
      <Button type="submit">Submit</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
  </form>
);
