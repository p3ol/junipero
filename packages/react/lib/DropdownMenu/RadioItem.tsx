import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { ItemIndicator, RadioItem } from '@radix-ui/react-dropdown-menu';

import { Check } from '../icons';
import { getDropdownMenuItemClassName } from './Item';

export declare interface DropdownMenuRadioItemProps
  extends ComponentPropsWithRef<typeof RadioItem> {}

const DropdownMenuRadioItem = ({
  children,
  className,
  ...rest
}: DropdownMenuRadioItemProps) => (
  <RadioItem
    data-slot="dropdown-menu-radio-item"
    { ...rest }
    className={classNames(
      'j-dropdown-menu-radio-item',
      getDropdownMenuItemClassName({ inset: true, className }),
    )}
  >
    <span className="absolute left-2 flex size-4 items-center justify-center">
      <ItemIndicator>
        <Check />
      </ItemIndicator>
    </span>
    { children }
  </RadioItem>
);

DropdownMenuRadioItem.displayName = 'DropdownMenu.RadioItem';

export default DropdownMenuRadioItem;
