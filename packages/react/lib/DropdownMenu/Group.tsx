import type { ComponentPropsWithRef } from 'react';
import { Group } from '@radix-ui/react-dropdown-menu';

export declare interface DropdownMenuGroupProps
  extends ComponentPropsWithRef<typeof Group> {}

const DropdownMenuGroup = (props: DropdownMenuGroupProps) => (
  <Group data-slot="dropdown-menu-group" { ...props } />
);

DropdownMenuGroup.displayName = 'DropdownMenu.Group';

export default DropdownMenuGroup;
