import * as Field from '../Field';
import TextArea from '.';

export default { title: 'react/TextArea' };

export const Basic = () => (
  <div className="flex w-72 flex-col gap-4">
    <TextArea placeholder="e.g. A yearly plan for loyal readers" />
    <TextArea defaultValue="A yearly plan for loyal readers" />
    <TextArea invalid defaultValue="A yearly plan for loyal readers" />
    <TextArea disabled placeholder="e.g. A yearly plan for loyal readers" />
  </div>
);

export const Rows = () => (
  <TextArea className="w-72" rows={6} placeholder="Six rows" />
);

export const WithField = () => (
  <Field.Root className="w-72" required>
    <Field.Label>Offer description</Field.Label>
    <TextArea
      placeholder="e.g. A yearly plan for loyal readers"
      onValidate={v => (v ?? '').length >= 10}
    />
    <Field.Description>Shown on the paywall.</Field.Description>
    <Field.Message>Must be at least 10 characters.</Field.Message>
  </Field.Root>
);
