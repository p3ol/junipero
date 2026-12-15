import * as Stepper from '.';

export default { title: 'react/Stepper' };

const steps = [
  { title: 'Offer' },
  { title: 'Targeting' },
  { title: 'Appearance' },
  { title: 'Publish' },
];

export const Basic = () => (
  <Stepper.Root active={2}>
    <Stepper.Step title="Offer" />
    <Stepper.Step title="Targeting" />
    <Stepper.Step title="Appearance" />
    <Stepper.Step title="Publish" />
  </Stepper.Root>
);

export const AllStates = () => (
  <div className="flex flex-col gap-8">
    { [0, 1, 2, 3, 4].map(active => (
      <Stepper.Root key={active} steps={steps} active={active} />
    )) }
  </div>
);

export const WithDescriptions = () => (
  <Stepper.Root
    active={1}
    steps={[
      { title: 'Offer', content: 'Pick a plan' },
      { title: 'Targeting', content: 'Choose segments' },
      { title: 'Publish', content: 'Go live' },
    ]}
  />
);

export const WithCustomIcons = () => (
  <Stepper.Root
    active={2}
    steps={[
      { title: 'Offer', icon: '★' },
      { title: 'Targeting', icon: '✓' },
      { title: 'Publish' },
    ]}
  />
);
