import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { SubTrigger } from '@radix-ui/react-dropdown-menu';

import { ChevronRight } from '../icons';
import { getDropdownMenuItemClassName } from './Item';

export declare interface DropdownMenuSubTriggerProps
  extends ComponentPropsWithRef<typeof SubTrigger> {
  inset?: boolean;
}

const DropdownMenuSubTrigger = ({
  children,
  className,
  inset,
  ...rest
}: DropdownMenuSubTriggerProps) => (
  <SubTrigger
    data-slot="dropdown-menu-sub-trigger"
    data-inset={inset || undefined}
    { ...rest }
    className={classNames('j-dropdown-menu-sub-trigger', getDropdownMenuItemClassName({
      inset,
      className: classNames('data-[state=open]:bg-accent', className),
    }))}
  >
    { children }
    <ChevronRight className="ml-auto" />
  </SubTrigger>
);

DropdownMenuSubTrigger.displayName = 'DropdownMenu.SubTrigger';

export default DropdownMenuSubTrigger;
