import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Content } from '@radix-ui/react-dropdown-menu';
import { type PortalContainer } from '@junipero/hooks';

import { getPopoverContentClassName } from '../Popover/Content';
import { useDropdownMenu } from './context';
import Portal from './Portal';

export declare interface DropdownMenuContentProps
  extends ComponentPropsWithRef<typeof Content> {
  container?: PortalContainer | null;
}

export const getDropdownMenuContentClassName = (className?: string) =>
  getPopoverContentClassName(classNames(
    'flex min-w-60 flex-col overflow-x-hidden overflow-y-auto p-1',
    'max-h-(--radix-dropdown-menu-content-available-height)',
    'origin-(--radix-dropdown-menu-content-transform-origin)',
    className,
  ));

const DropdownMenuContent = ({
  align = 'start',
  className,
  container,
  forceMount,
  sideOffset = 6,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: DropdownMenuContentProps) => {
  const menu = useDropdownMenu();

  return (
    <Portal container={container} forceMount={forceMount}>
      <Content
        data-slot="dropdown-menu-content"
        align={align}
        sideOffset={sideOffset}
        forceMount={forceMount}
        { ...rest }
        className={classNames(
          'j-dropdown-menu-content',
          getDropdownMenuContentClassName(className),
        )}
        onPointerEnter={e => {
          onPointerEnter?.(e);

          if (menu?.trigger === 'hover' && e.pointerType === 'mouse') {
            menu.onHoverStart();
          }
        }}
        onPointerLeave={e => {
          onPointerLeave?.(e);

          if (menu?.trigger === 'hover' && e.pointerType === 'mouse') {
            menu.onHoverEnd();
          }
        }}
      />
    </Portal>
  );
};

DropdownMenuContent.displayName = 'DropdownMenu.Content';

export default DropdownMenuContent;
