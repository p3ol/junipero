import { useState } from 'react';
import { action } from 'storybook/actions';

import * as Field from '../Field';
import Checkbox from '.';

export default { title: 'react/Checkbox' };

export const Basic = () => (
  <div className="flex flex-col gap-4">
    <Checkbox onCheckedChange={action('change')}>Weekly summary</Checkbox>
    <Checkbox defaultChecked onCheckedChange={action('change')}>
      Weekly summary
    </Checkbox>
    <Checkbox defaultChecked="indeterminate" onCheckedChange={action('change')}>
      Weekly summary
    </Checkbox>
  </div>
);

export const Disabled = () => (
  <div className="flex flex-col gap-4">
    <Checkbox disabled>Weekly summary</Checkbox>
    <Checkbox disabled defaultChecked>Weekly summary</Checkbox>
    <Checkbox disabled defaultChecked="indeterminate">Weekly summary</Checkbox>
  </div>
);

export const WithDescription = () => (
  <Checkbox description="Every Monday at 9am, to the whole team.">
    Weekly summary
  </Checkbox>
);

export const WithoutLabel = () => (
  <Checkbox aria-label="Select row" />
);

export const WithValue = () => (
  <Checkbox name="agreement" value="yes" onCheckedChange={action('change')}>
    Check this
  </Checkbox>
);

export const WithAllEvents = () => (
  <Checkbox
    onCheckedChange={action('change')}
    onFocus={action('focus')}
    onBlur={action('blur')}
  >
    Check this
  </Checkbox>
);

export const WithField = () => (
  <Field.Root required>
    <Field.Label>CGU</Field.Label>
    <Checkbox>I have read and accept the CGU</Checkbox>
    <Field.Description>You can see our CGU here.</Field.Description>
    <Field.Message>You must accept the CGU.</Field.Message>
  </Field.Root>
);

export const Controlled = () => {
  const [checked, setChecked] = useState(false);

  return (
    <div className="flex items-center gap-4">
      <button onClick={() => setChecked(c => !c)}>Toggle</button>
      <Checkbox
        checked={checked}
        onCheckedChange={c => {
          setChecked(c === true);
          action('change')(c);
        }}
      >
        Check this
      </Checkbox>
    </div>
  );
};
