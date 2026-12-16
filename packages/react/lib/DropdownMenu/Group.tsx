import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Group } from '@radix-ui/react-dropdown-menu';

export declare interface DropdownMenuGroupProps
  extends ComponentPropsWithRef<typeof Group> {}

const DropdownMenuGroup = ({
  className,
  ...rest
}: DropdownMenuGroupProps) => (
  <Group
    data-slot="dropdown-menu-group"
    { ...rest }
    className={classNames('j-dropdown-menu-group', className)}
  />
);

DropdownMenuGroup.displayName = 'DropdownMenu.Group';

export default DropdownMenuGroup;
