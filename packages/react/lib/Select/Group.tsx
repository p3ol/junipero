import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Group } from '@radix-ui/react-select';

export declare interface SelectGroupProps
  extends ComponentPropsWithRef<typeof Group> {}

const SelectGroup = ({
  className,
  ...rest
}: SelectGroupProps) => (
  <Group
    data-slot="select-group"
    { ...rest }
    className={classNames('j-select-group', className)}
  />
);

SelectGroup.displayName = 'Select.Group';

export default SelectGroup;
