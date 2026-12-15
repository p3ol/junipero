import { useState } from 'react';
import { action } from 'storybook/actions';

import * as Field from '../Field';
import Slider from '.';

export default { title: 'react/Slider' };

export const Basic = () => (
  <Slider
    className="w-72"
    defaultValue={60}
    onValueChange={action('change')}
    onValueCommit={action('commit')}
  />
);

export const Range = () => (
  <Slider
    className="w-72"
    defaultValue={[20, 60]}
    onValueChange={action('change')}
  />
);

export const WithoutTooltip = () => (
  <Slider className="w-72" defaultValue={60} tooltipEnabled={false} />
);

export const WithStepAndLimits = () => (
  <Slider
    className="w-72"
    min={0}
    max={1}
    step={0.05}
    minValue={0.2}
    maxValue={0.8}
    defaultValue={0.5}
    parseTitle={v => `${Math.round(v * 100)} %`}
  />
);

export const Disabled = () => (
  <Slider className="w-72" defaultValue={60} disabled />
);

export const Vertical = () => (
  <div className="h-48">
    <Slider orientation="vertical" defaultValue={60} />
  </div>
);

export const WithLabelAndValue = () => {
  const [value, setValue] = useState(60);

  return (
    <Field.Root className="w-72">
      <div className="flex items-start justify-between">
        <Field.Label>Trigger threshold</Field.Label>
        <span className="font-mono text-code text-muted-foreground">
          { value } %
        </span>
      </div>
      <div className="pt-2">
        <Slider
          value={value}
          tooltipEnabled={false}
          onValueChange={v => setValue(v as number)}
        />
      </div>
    </Field.Root>
  );
};

export const RangeWithLabelAndValue = () => {
  const [value, setValue] = useState([20, 60]);

  return (
    <Field.Root className="w-72">
      <div className="flex items-start justify-between">
        <Field.Label>Trigger threshold</Field.Label>
        <span className="font-mono text-code text-muted-foreground">
          { value[0] } % – { value[1] } %
        </span>
      </div>
      <div className="pt-2">
        <Slider
          value={value}
          tooltipEnabled={false}
          onValueChange={v => setValue(v as number[])}
        />
      </div>
    </Field.Root>
  );
};
