import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Separator } from '@radix-ui/react-dropdown-menu';

export declare interface DropdownMenuSeparatorProps
  extends ComponentPropsWithRef<typeof Separator> {}

const DropdownMenuSeparator = ({
  className,
  ...rest
}: DropdownMenuSeparatorProps) => (
  <Separator
    data-slot="dropdown-menu-separator"
    { ...rest }
    className={classNames('j-dropdown-menu-separator', 'my-1 h-px shrink-0 bg-border', className)}
  />
);

DropdownMenuSeparator.displayName = 'DropdownMenu.Separator';

export default DropdownMenuSeparator;
