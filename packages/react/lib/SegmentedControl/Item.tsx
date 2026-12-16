import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Item } from '@radix-ui/react-radio-group';

export declare interface SegmentedControlItemProps
  extends ComponentPropsWithRef<typeof Item> {}

const SegmentedControlItem = ({
  className,
  ...rest
}: SegmentedControlItemProps) => (
  <Item
    data-slot="segmented-control-item"
    { ...rest }
    className={classNames(
      'j-segmented-control-item',
      'inline-flex h-(--control-height) shrink-0 cursor-pointer items-center',
      'justify-center gap-1.5 rounded-md border border-transparent px-3',
      'text-small font-medium whitespace-nowrap text-muted-foreground',
      'outline-none transition-colors select-none hover:text-foreground',
      'focus-visible:ring-2 focus-visible:ring-ring',
      'focus-visible:ring-offset-2 focus-visible:ring-offset-muted',
      'disabled:pointer-events-none disabled:opacity-50',
      'data-[state=checked]:border-border data-[state=checked]:bg-background',
      'data-[state=checked]:text-foreground [&_svg]:size-4',
      className,
    )}
  />
);

SegmentedControlItem.displayName = 'SegmentedControl.Item';

export default SegmentedControlItem;
