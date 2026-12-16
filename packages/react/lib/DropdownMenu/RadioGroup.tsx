import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { RadioGroup } from '@radix-ui/react-dropdown-menu';

export declare interface DropdownMenuRadioGroupProps
  extends ComponentPropsWithRef<typeof RadioGroup> {}

const DropdownMenuRadioGroup = ({
  className,
  ...rest
}: DropdownMenuRadioGroupProps) => (
  <RadioGroup
    data-slot="dropdown-menu-radio-group"
    { ...rest }
    className={classNames('j-dropdown-menu-radio-group', className)}
  />
);

DropdownMenuRadioGroup.displayName = 'DropdownMenu.RadioGroup';

export default DropdownMenuRadioGroup;
