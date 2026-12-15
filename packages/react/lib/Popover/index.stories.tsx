import Button from '../Button';
import * as Popover from '.';

export default { title: 'react/Popover' };

export const Basic = () => (
  <Popover.Root>
    <Popover.Trigger asChild>
      <Button variant="outline">Open popover</Button>
    </Popover.Trigger>
    <Popover.Content className="w-64 text-sm">
      Readers will see the new offer on their next visit.
    </Popover.Content>
  </Popover.Root>
);
