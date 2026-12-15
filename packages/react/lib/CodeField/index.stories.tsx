import { action } from 'storybook/actions';

import * as Field from '../Field';
import CodeField from '.';

export default { title: 'react/CodeField' };

export const Basic = () => (
  <CodeField onValueChange={action('change')} />
);

export const WithSeparator = () => (
  <CodeField separator defaultValue="4821" onValueChange={action('change')} />
);

export const AutoFocused = () => (
  <CodeField autoFocus onValueChange={action('change')} />
);

export const WithValue = () => (
  <CodeField defaultValue="253453" onValueChange={action('change')} />
);

export const CustomLength = () => (
  <CodeField length={4} onValueChange={action('change')} />
);

export const Invalid = () => (
  <CodeField invalid defaultValue="253" />
);

export const Disabled = () => (
  <CodeField disabled defaultValue="253453" />
);

export const WithValidation = () => (
  <CodeField onValidate={val => /^[0-9]+$/g.test(val)} />
);

export const WithField = () => (
  <Field.Root required>
    <Field.Label>One-time code</Field.Label>
    <CodeField
      separator
      name="code"
      onValidate={(val, { required }) => val.length === 6 || !required}
      onValueChange={action('change')}
    />
    <Field.Description>We sent it to your email address.</Field.Description>
    <Field.Message>The code must have 6 digits.</Field.Message>
  </Field.Root>
);
