import { action } from 'storybook/actions';

import { Info } from '../icons';
import Button from '../Button';
import IconButton from '../IconButton';
import * as Tooltip from '.';

export default { title: 'react/Tooltip' };

export const Basic = () => (
  <Tooltip.Provider>
    <div className="flex gap-4 p-16">
      <Tooltip.Root onOpenChange={action('openChange')}>
        <Tooltip.Trigger asChild>
          <Button variant="outline">Top</Button>
        </Tooltip.Trigger>
        <Tooltip.Content>Copy link</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Button variant="outline">Bottom</Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="bottom">Copy link</Tooltip.Content>
      </Tooltip.Root>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <IconButton variant="ghost" aria-label="Info">
            <Info />
          </IconButton>
        </Tooltip.Trigger>
        <Tooltip.Content side="right">More info</Tooltip.Content>
      </Tooltip.Root>
    </div>
  </Tooltip.Provider>
);

export const Simple = () => (
  <div className="p-16">
    <Tooltip.Simple text="Text" onOpenChange={action('openChange')}>
      Hover me
    </Tooltip.Simple>
  </div>
);

export const Click = () => (
  <div className="p-16">
    <Tooltip.Simple
      text="Text"
      trigger="click"
      onOpenChange={action('openChange')}
    >
      Click me
    </Tooltip.Simple>
  </div>
);

export const AlwaysOpen = () => (
  <div className="p-16">
    <Tooltip.Simple text="Text" trigger="manual" open>
      <Button variant="outline">Anchor</Button>
    </Tooltip.Simple>
  </div>
);

export const Disabled = () => (
  <div className="p-16">
    <Tooltip.Simple text="Never visible" disabled>
      <Button variant="outline">Hover me</Button>
    </Tooltip.Simple>
  </div>
);
