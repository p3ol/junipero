import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Item } from '@radix-ui/react-dropdown-menu';

export declare type DropdownMenuItemVariant = 'default' | 'destructive';

export declare interface DropdownMenuItemProps
  extends ComponentPropsWithRef<typeof Item> {
  inset?: boolean;
  variant?: DropdownMenuItemVariant;
}

export const getDropdownMenuItemClassName = ({
  inset,
  variant = 'default',
  className,
}: Pick<DropdownMenuItemProps, 'inset' | 'variant' | 'className'> = {}) =>
  classNames(
    'relative flex h-8 w-full cursor-default items-center gap-2 rounded-md',
    'text-sm outline-none select-none data-[highlighted]:bg-accent',
    'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
    inset ? 'pr-2 pl-8' : 'px-2',
    variant === 'destructive'
      ? 'text-danger'
      : 'text-popover-foreground data-[highlighted]:text-accent-foreground ' +
        '[&>svg]:text-muted-foreground',
    className,
  );

const DropdownMenuItem = ({
  className,
  inset,
  variant = 'default',
  ...rest
}: DropdownMenuItemProps) => (
  <Item
    data-slot="dropdown-menu-item"
    data-variant={variant}
    data-inset={inset || undefined}
    { ...rest }
    className={classNames(
      'j-dropdown-menu-item',
      getDropdownMenuItemClassName({ inset, variant, className }),
    )}
  />
);

DropdownMenuItem.displayName = 'DropdownMenu.Item';

export default DropdownMenuItem;
