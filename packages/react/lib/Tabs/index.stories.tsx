import { action } from 'storybook/actions';

import * as Tabs from '.';

export default { title: 'react/Tabs' };

export const Basic = () => (
  <Tabs.Root
    className="w-[560px]"
    defaultValue="offers"
    onValueChange={action('change')}
  >
    <Tabs.List>
      <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
      <Tabs.Trigger value="offers">Offers</Tabs.Trigger>
      <Tabs.Trigger value="segments">Segments</Tabs.Trigger>
      <Tabs.Trigger value="settings" disabled>Settings</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="overview" className="text-sm text-muted-foreground">
      Overview content
    </Tabs.Content>
    <Tabs.Content value="offers" className="text-sm text-muted-foreground">
      Offers content
    </Tabs.Content>
    <Tabs.Content value="segments" className="text-sm text-muted-foreground">
      Segments content
    </Tabs.Content>
  </Tabs.Root>
);

export const Segmented = () => (
  <Tabs.Root
    variant="segmented"
    defaultValue="month"
    onValueChange={action('change')}
  >
    <Tabs.List>
      <Tabs.Trigger value="day">Day</Tabs.Trigger>
      <Tabs.Trigger value="week">Week</Tabs.Trigger>
      <Tabs.Trigger value="month">Month</Tabs.Trigger>
      <Tabs.Trigger value="year">Year</Tabs.Trigger>
    </Tabs.List>
  </Tabs.Root>
);

export const WithTabsProp = () => (
  <Tabs.Root
    className="w-[560px]"
    tabs={[
      { title: 'Title One', content: 'Content One' },
      { title: 'Title Two', content: 'Content Two' },
      { title: 'Title Three', content: 'Content Three', disabled: true },
    ]}
    onToggle={action('toggle')}
  />
);
