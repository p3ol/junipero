import type { ComponentPropsWithRef } from 'react';
import { Trigger } from '@radix-ui/react-popover';

export declare interface PopoverTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {}

const PopoverTrigger = (props: PopoverTriggerProps) => (
  <Trigger data-slot="popover-trigger" { ...props } />
);

PopoverTrigger.displayName = 'Popover.Trigger';

export default PopoverTrigger;
