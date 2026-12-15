import * as SegmentedControl from '.';

export default { title: 'react/SegmentedControl' };

const Periods = (props: SegmentedControl.SegmentedControlRootProps) => (
  <SegmentedControl.Root aria-label="Period" defaultValue="month" { ...props }>
    <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
    <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
    <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
    <SegmentedControl.Item value="year">Year</SegmentedControl.Item>
  </SegmentedControl.Root>
);

export const Basic = () => <Periods />;

export const Sizes = () => (
  <div className="flex flex-col items-start gap-4">
    <Periods size="1" />
    <Periods size="2" />
    <Periods size="3" />
    <Periods size="4" />
  </div>
);

export const Disabled = () => <Periods disabled />;

export const LightTheme = () => (
  <div className="light rounded-lg bg-background p-6">
    <Periods />
  </div>
);
