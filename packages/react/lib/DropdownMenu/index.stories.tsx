import { useState } from 'react';
import { action } from 'storybook/actions';

import { Ellipsis } from '../icons';
import Button from '../Button';
import IconButton from '../IconButton';
import * as DropdownMenu from '.';

export default { title: 'react/DropdownMenu' };

export const Basic = () => {
  const [drafts, setDrafts] = useState(true);

  return (
    <DropdownMenu.Root onOpenChange={action('openChange')}>
      <DropdownMenu.Trigger asChild>
        <IconButton variant="outline" aria-label="Actions">
          <Ellipsis />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Label>Paywall</DropdownMenu.Label>
        <DropdownMenu.Item onSelect={action('edit')}>
          Edit
          <DropdownMenu.Shortcut>⌘E</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Item onSelect={action('duplicate')}>
          Duplicate
          <DropdownMenu.Shortcut>⌘D</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent>
            <DropdownMenu.Item>Email</DropdownMenu.Item>
            <DropdownMenu.Item>Copy link</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
        <DropdownMenu.Separator />
        <DropdownMenu.CheckboxItem
          checked={drafts}
          onCheckedChange={setDrafts}
        >
          Show drafts
        </DropdownMenu.CheckboxItem>
        <DropdownMenu.Item inset>Show history</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item disabled>Archive</DropdownMenu.Item>
        <DropdownMenu.Item variant="destructive" onSelect={action('delete')}>
          Delete
          <DropdownMenu.Shortcut>⌘Del</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export const WithGroups = () => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <Button variant="outline">Open me</Button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Group>
        <DropdownMenu.Label>Test group</DropdownMenu.Label>
        <DropdownMenu.Item>Item 1</DropdownMenu.Item>
      </DropdownMenu.Group>
      <DropdownMenu.Separator />
      <DropdownMenu.Group>
        <DropdownMenu.Label>Another group</DropdownMenu.Label>
        <DropdownMenu.Item>Item 2</DropdownMenu.Item>
      </DropdownMenu.Group>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);

export const RadioItems = () => {
  const [period, setPeriod] = useState('monthly');

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="outline">Period: { period }</Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.RadioGroup value={period} onValueChange={setPeriod}>
          <DropdownMenu.RadioItem value="weekly">Weekly</DropdownMenu.RadioItem>
          <DropdownMenu.RadioItem value="monthly">
            Monthly
          </DropdownMenu.RadioItem>
          <DropdownMenu.RadioItem value="yearly">Yearly</DropdownMenu.RadioItem>
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

export const Hover = () => (
  <DropdownMenu.Root trigger="hover" onOpenChange={action('openChange')}>
    <DropdownMenu.Trigger asChild>
      <Button variant="outline">Hover me</Button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Item>Item 1</DropdownMenu.Item>
      <DropdownMenu.Item>Item 2</DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);

export const Placement = () => (
  <div className="flex gap-4 p-24">
    { (['top', 'right', 'bottom', 'left'] as const).map(side => (
      <DropdownMenu.Root key={side}>
        <DropdownMenu.Trigger asChild>
          <Button variant="outline">{ side }</Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content side={side} align="end">
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
          <DropdownMenu.Item>Item 2</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    )) }
  </div>
);

export const Disabled = () => (
  <DropdownMenu.Root disabled>
    <DropdownMenu.Trigger asChild>
      <Button variant="outline">Can&apos;t open me</Button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Content>
      <DropdownMenu.Item>Item 1</DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
);
