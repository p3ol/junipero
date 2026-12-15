import { useState } from 'react';
import { action } from 'storybook/actions';

import * as Field from '../Field';
import Switch from '.';

export default { title: 'react/Switch' };

export const Basic = () => (
  <div className="flex flex-col gap-4">
    <Switch onCheckedChange={action('change')}>Paywall active</Switch>
    <Switch defaultChecked onCheckedChange={action('change')}>
      Paywall active
    </Switch>
  </div>
);

export const Disabled = () => (
  <div className="flex flex-col gap-4">
    <Switch disabled>Paywall active</Switch>
    <Switch disabled defaultChecked>Paywall active</Switch>
  </div>
);

export const WithoutLabel = () => (
  <Switch aria-label="Paywall active" />
);

export const WithValue = () => (
  <Switch name="paywall" value="active" onCheckedChange={action('change')}>
    Paywall active
  </Switch>
);

export const WithField = () => (
  <Field.Root required>
    <Field.Label>Terms</Field.Label>
    <Switch>I accept the terms</Switch>
    <Field.Description>Required to publish the offer.</Field.Description>
    <Field.Message>You must accept the terms.</Field.Message>
  </Field.Root>
);

export const Controlled = () => {
  const [checked, setChecked] = useState(false);

  return (
    <div className="flex items-center gap-4">
      <button onClick={() => setChecked(c => !c)}>change value</button>
      <Switch checked={checked} onCheckedChange={setChecked}>
        Display more
      </Switch>
    </div>
  );
};
