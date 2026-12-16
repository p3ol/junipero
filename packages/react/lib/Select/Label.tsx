import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Label } from '@radix-ui/react-select';

export declare interface SelectLabelProps
  extends ComponentPropsWithRef<typeof Label> {}

export const getSelectLabelClassName = (className?: string) => classNames(
  'flex h-7 items-start pt-2 pr-2 pb-1 pl-8',
  'font-mono text-overline font-medium uppercase text-muted-foreground',
  className,
);

const SelectLabel = ({ className, ...rest }: SelectLabelProps) => (
  <Label
    data-slot="select-label"
    { ...rest }
    className={classNames('j-select-label', getSelectLabelClassName(className))}
  />
);

SelectLabel.displayName = 'Select.Label';

export default SelectLabel;
