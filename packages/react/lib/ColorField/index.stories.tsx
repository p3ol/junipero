import { useState } from 'react';
import { action } from 'storybook/actions';

import Button from '../Button';
import * as Field from '../Field';
import ColorField from '.';

export default { title: 'react/ColorField' };

export const Basic = () => (
  <ColorField
    className="w-60"
    placeholder="Pick a color"
    onValueChange={action('value change')}
    onOpenChange={action('open change')}
  />
);

export const States = () => (
  <div className="flex w-60 flex-col gap-4">
    <ColorField defaultValue="#5A6BFF" />
    <ColorField defaultValue="#5A6BFF" defaultOpen />
  </div>
);

export const EmptyBlackAndTranslucent = () => (
  <div className="flex w-60 flex-col gap-4">
    <ColorField placeholder="No color" />
    <ColorField defaultValue="#000000" />
    <ColorField
      defaultValue="rgba(90, 107, 255, 0.4)"
      format="rgba"
      defaultOpen
    />
  </div>
);

export const Sizes = () => (
  <div className="flex w-60 flex-col gap-4">
    <ColorField size="1" defaultValue="#5A6BFF" />
    <ColorField size="2" defaultValue="#5A6BFF" />
    <ColorField size="3" defaultValue="#5A6BFF" />
    <ColorField size="4" defaultValue="#5A6BFF" />
  </div>
);

export const WithField = () => (
  <Field.Root className="w-60">
    <Field.Label>Eye color</Field.Label>
    <ColorField
      placeholder="Pick a color"
      onValueChange={action('value change')}
      onValidate={() => false}
    />
    <Field.Description>
      Take a closer look at your eyes in a mirror
    </Field.Description>
    <Field.Message>This color is not valid.</Field.Message>
  </Field.Root>
);

export const OpenOnFocus = () => (
  <ColorField
    className="w-60"
    openOnFocus
    placeholder="Focus me"
    onValueChange={action('value change')}
  />
);

export const Formats = () => (
  <div className="flex w-60 flex-col gap-4">
    <ColorField format="hex" defaultValue="#5A6BFF" />
    <ColorField format="rgb" defaultValue="rgb(90, 107, 255)" />
    <ColorField format="hsl" defaultValue="hsl(234, 100%, 68%)" />
    <ColorField defaultValue="rgba(90, 107, 255, 0.5)" />
  </div>
);

export const Disabled = () => (
  <ColorField className="w-60" disabled defaultValue="#5A6BFF" />
);

const PRESETS = [
  { value: '#6C5CE7', title: 'Purple' },
  { value: '#00B894', title: 'Green' },
  { value: '#FDCB6E', title: 'Yellow' },
  { value: 'var(--brand-color)', color: '#E17055', title: 'Brand color' },
];

export const WithPresets = () => (
  <ColorField
    className="w-60"
    presets={PRESETS}
    onValueChange={action('value change')}
  />
);

export const WithCustomPresetsLabel = () => (
  <ColorField
    className="w-60"
    presets={PRESETS}
    presetsLabel="Palette"
    onValueChange={action('value change')}
  />
);

export const WithPresetsGroups = () => (
  <ColorField
    className="w-60"
    presets={[
      { label: 'Basic colors', presets: PRESETS.slice(0, 3) },
      { label: 'Brand', presets: PRESETS.slice(3) },
    ]}
    onValueChange={action('value change')}
  />
);

export const WithCustomMenuContent = () => (
  <ColorField
    className="w-60"
    onValueChange={action('value change')}
    renderMenuContent={({ value, setValue, close }) => (
      <Button
        variant="outline"
        size="1"
        className="w-full"
        disabled={!value}
        onClick={() => {
          setValue('');
          close();
        }}
      >
        Clear
      </Button>
    )}
  />
);

export const Controlled = () => {
  const [value, setValue] = useState('#5A6BFF');

  return (
    <div className="flex w-60 flex-col gap-4">
      <ColorField value={value} onValueChange={setValue} />
      <div
        className="h-16 rounded-lg border border-border"
        style={{ backgroundColor: value }}
      />
    </div>
  );
};

export const InForm = () => (
  <form
    className="flex w-60 flex-col gap-4"
    onSubmit={e => {
      e.preventDefault();
      action('submit')(new FormData(e.currentTarget).get('color'));
    }}
  >
    <ColorField name="color" defaultValue="#5A6BFF" />
    <div className="flex gap-2">
      <Button type="submit">Submit</Button>
      <Button type="reset" variant="outline">Reset</Button>
    </div>
  </form>
);
