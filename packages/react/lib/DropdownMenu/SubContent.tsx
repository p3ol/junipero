import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { SubContent } from '@radix-ui/react-dropdown-menu';
import { type PortalContainer } from '@junipero/hooks';

import { getDropdownMenuContentClassName } from './Content';
import Portal from './Portal';

export declare interface DropdownMenuSubContentProps
  extends ComponentPropsWithRef<typeof SubContent> {
  container?: PortalContainer | null;
}

const DropdownMenuSubContent = ({
  alignOffset = -5,
  className,
  container,
  forceMount,
  sideOffset = 4,
  ...rest
}: DropdownMenuSubContentProps) => (
  <Portal container={container} forceMount={forceMount}>
    <SubContent
      data-slot="dropdown-menu-sub-content"
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      forceMount={forceMount}
      { ...rest }
      className={classNames(
        'j-dropdown-menu-sub-content',
        getDropdownMenuContentClassName(className),
      )}
    />
  </Portal>
);

DropdownMenuSubContent.displayName = 'DropdownMenu.SubContent';

export default DropdownMenuSubContent;
