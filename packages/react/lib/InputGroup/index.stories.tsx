import { Search } from '../icons';
import * as Field from '../Field';
import * as TextField from '../TextField';
import Button from '../Button';
import * as InputGroup from '.';

export default { title: 'react/InputGroup' };

export const Basic = () => (
  <InputGroup.Root className="w-80">
    <InputGroup.Addon>https://</InputGroup.Addon>
    <TextField.Root defaultValue="lemonde.fr" />
  </InputGroup.Root>
);

export const WithTextFieldPrefix = () => (
  <Field.Root className="w-80">
    <Field.Label>Amount</Field.Label>
    <InputGroup.Root>
      <InputGroup.Addon>€</InputGroup.Addon>
      <TextField.Root type="number" placeholder="0" />
    </InputGroup.Root>
  </Field.Root>
);

export const WithTextFieldSuffix = () => (
  <Field.Root className="w-80">
    <Field.Label>Amount</Field.Label>
    <InputGroup.Root>
      <TextField.Root type="number" placeholder="0" />
      <InputGroup.Addon>€</InputGroup.Addon>
    </InputGroup.Root>
  </Field.Root>
);

export const WithTextFieldCenter = () => (
  <InputGroup.Root className="w-96">
    <TextField.Root placeholder="username" />
    <InputGroup.Addon>@</InputGroup.Addon>
    <TextField.Root placeholder="domain.com" />
  </InputGroup.Root>
);

export const WithButton = () => (
  <InputGroup.Root className="w-96">
    <InputGroup.Addon>€</InputGroup.Addon>
    <TextField.Root type="number" placeholder="0" />
    <Button>Update</Button>
  </InputGroup.Root>
);

export const WithSelectPrefix = () => (
  <InputGroup.Root className="w-80">
    <InputGroup.Addon>€</InputGroup.Addon>
    <select
      className={
        'h-(--control-height) rounded-md border border-input ' +
        'bg-background px-(--control-input-padding-x) text-sm text-foreground'
      }
    >
      <option>Monthly</option>
      <option>Yearly</option>
    </select>
  </InputGroup.Root>
);

export const WithSelectSuffix = () => (
  <InputGroup.Root className="w-80">
    <TextField.Root type="number" placeholder="0" />
    <select
      className={
        'h-(--control-height) rounded-md border border-input ' +
        'bg-background px-(--control-input-padding-x) text-sm text-foreground'
      }
    >
      <option>EUR</option>
      <option>USD</option>
    </select>
  </InputGroup.Root>
);

export const WithIconAddon = () => (
  <InputGroup.Root className="w-80">
    <InputGroup.Addon><Search /></InputGroup.Addon>
    <TextField.Root placeholder="Search offers" />
  </InputGroup.Root>
);

export const WithMultipleElements = () => (
  <InputGroup.Root className="w-[40rem]">
    <InputGroup.Addon>€</InputGroup.Addon>
    <TextField.Root type="number" placeholder="0" />
    <InputGroup.Addon>@</InputGroup.Addon>
    <TextField.Root placeholder="username" />
    <InputGroup.Addon>seconds</InputGroup.Addon>
    <TextField.Root type="number" placeholder="30" />
    <Button>Update</Button>
  </InputGroup.Root>
);

export const Sizes = () => (
  <div className="flex w-80 flex-col gap-4">
    <InputGroup.Root size="1">
      <InputGroup.Addon>https://</InputGroup.Addon>
      <TextField.Root placeholder="Size 1" />
    </InputGroup.Root>
    <InputGroup.Root size="2">
      <InputGroup.Addon>https://</InputGroup.Addon>
      <TextField.Root placeholder="Size 2" />
    </InputGroup.Root>
    <InputGroup.Root size="3">
      <InputGroup.Addon>https://</InputGroup.Addon>
      <TextField.Root placeholder="Size 3" />
    </InputGroup.Root>
    <InputGroup.Root size="4">
      <InputGroup.Addon>https://</InputGroup.Addon>
      <TextField.Root placeholder="Size 4" />
    </InputGroup.Root>
  </div>
);
