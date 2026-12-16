import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Value } from '@radix-ui/react-select';

export declare interface SelectValueProps
  extends ComponentPropsWithRef<typeof Value> {}

const SelectValue = ({ className, ...rest }: SelectValueProps) => (
  <Value
    data-slot="select-value"
    { ...rest }
    className={classNames('j-select-value', 'min-w-0 flex-1 truncate', className)}
  />
);

SelectValue.displayName = 'Select.Value';

export default SelectValue;
