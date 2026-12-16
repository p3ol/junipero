import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Separator } from '@radix-ui/react-select';

export declare interface SelectSeparatorProps
  extends ComponentPropsWithRef<typeof Separator> {}

const SelectSeparator = ({ className, ...rest }: SelectSeparatorProps) => (
  <Separator
    data-slot="select-separator"
    { ...rest }
    className={classNames('j-select-separator', '-mx-1 my-1 h-px bg-border', className)}
  />
);

SelectSeparator.displayName = 'Select.Separator';

export default SelectSeparator;
