import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Label } from '@radix-ui/react-dropdown-menu';

export declare interface DropdownMenuLabelProps
  extends ComponentPropsWithRef<typeof Label> {
  inset?: boolean;
}

const DropdownMenuLabel = ({
  className,
  inset,
  ...rest
}: DropdownMenuLabelProps) => (
  <Label
    data-slot="dropdown-menu-label"
    data-inset={inset || undefined}
    { ...rest }
    className={classNames(
      'j-dropdown-menu-label',
      'flex h-7 items-start pt-2 pb-1 font-mono text-overline font-medium',
      'text-muted-foreground uppercase select-none',
      inset ? 'pr-2 pl-8' : 'px-2',
      className,
    )}
  />
);

DropdownMenuLabel.displayName = 'DropdownMenu.Label';

export default DropdownMenuLabel;
