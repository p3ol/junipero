import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import {
  type PopoverPortalProps,
  Content,
  Portal,
} from '@radix-ui/react-popover';

export declare interface PopoverContentProps
  extends ComponentPropsWithRef<typeof Content> {
  container?: PopoverPortalProps['container'];
}

export const getPopoverContentClassName = (className?: string) => classNames(
  'z-50 rounded-lg border border-border bg-popover text-popover-foreground',
  'shadow-popover outline-none',
  'data-[state=open]:animate-popover-in',
  'data-[state=closed]:animate-popover-out',
  className,
);

const PopoverContent = ({
  className,
  container,
  sideOffset = 6,
  align = 'start',
  ...rest
}: PopoverContentProps) => (
  <Portal container={container}>
    <Content
      data-slot="popover-content"
      sideOffset={sideOffset}
      align={align}
      { ...rest }
      className={classNames(
        'j-popover-content',
        getPopoverContentClassName(classNames('p-3', className)),
      )}
    />
  </Portal>
);

PopoverContent.displayName = 'Popover.Content';

export default PopoverContent;
