import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { CheckboxItem, ItemIndicator } from '@radix-ui/react-dropdown-menu';

import { Check } from '../icons';
import { getDropdownMenuItemClassName } from './Item';

export declare interface DropdownMenuCheckboxItemProps
  extends ComponentPropsWithRef<typeof CheckboxItem> {}

const DropdownMenuCheckboxItem = ({
  children,
  className,
  ...rest
}: DropdownMenuCheckboxItemProps) => (
  <CheckboxItem
    data-slot="dropdown-menu-checkbox-item"
    { ...rest }
    className={classNames(
      'j-dropdown-menu-checkbox-item',
      getDropdownMenuItemClassName({ inset: true, className }),
    )}
  >
    <span className="absolute left-2 flex size-4 items-center justify-center">
      <ItemIndicator>
        <Check />
      </ItemIndicator>
    </span>
    { children }
  </CheckboxItem>
);

DropdownMenuCheckboxItem.displayName = 'DropdownMenu.CheckboxItem';

export default DropdownMenuCheckboxItem;
