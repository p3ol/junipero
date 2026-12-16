import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Trigger } from '@radix-ui/react-popover';

export declare interface PopoverTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {}

const PopoverTrigger = ({
  className,
  ...rest
}: PopoverTriggerProps) => (
  <Trigger
    data-slot="popover-trigger"
    { ...rest }
    className={classNames('j-popover-trigger', className)}
  />
);

PopoverTrigger.displayName = 'Popover.Trigger';

export default PopoverTrigger;
