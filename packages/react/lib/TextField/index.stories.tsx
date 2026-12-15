import { Search } from '../icons';
import * as Field from '../Field';
import * as TextField from '.';

export default { title: 'react/TextField' };

export const Basic = () => (
  <div className="flex w-72 flex-col gap-4">
    <TextField.Root placeholder="e.g. Premium annual" />
    <TextField.Root defaultValue="Premium annual" />
    <TextField.Root invalid defaultValue="Premium annual" />
    <TextField.Root disabled placeholder="e.g. Premium annual" />
  </div>
);

export const Sizes = () => (
  <div className="flex w-72 flex-col gap-4">
    <TextField.Root size="1" placeholder="Size 1" />
    <TextField.Root size="2" placeholder="Size 2" />
    <TextField.Root size="3" placeholder="Size 3" />
    <TextField.Root size="4" placeholder="Size 4" />
  </div>
);

export const WithSlots = () => (
  <div className="flex w-72 flex-col gap-4">
    <TextField.Root placeholder="Search offers">
      <TextField.Slot><Search /></TextField.Slot>
    </TextField.Root>
    <TextField.Root type="number" placeholder="0">
      <TextField.Slot side="right">%</TextField.Slot>
    </TextField.Root>
  </div>
);

export const WithField = () => (
  <Field.Root className="w-72" required>
    <Field.Label>Offer name</Field.Label>
    <TextField.Root
      placeholder="e.g. Premium annual"
      onValidate={v => String(v ?? '').length >= 3}
    />
    <Field.Description>Only visible inside Poool.</Field.Description>
    <Field.Message>Must be at least 3 characters.</Field.Message>
  </Field.Root>
);

export const Number = () => (
  <TextField.Root
    className="w-72"
    type="number"
    placeholder="Amount"
  />
);

export const LightTheme = () => (
  <div className="light flex w-80 flex-col gap-4 rounded-lg bg-background p-6">
    <TextField.Root placeholder="e.g. Premium annual" />
    <TextField.Root defaultValue="Premium annual" />
    <TextField.Root invalid defaultValue="Premium annual" />
    <TextField.Root disabled placeholder="e.g. Premium annual" />
  </div>
);
