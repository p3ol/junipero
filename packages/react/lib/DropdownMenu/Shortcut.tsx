import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface DropdownMenuShortcutProps
  extends ComponentPropsWithRef<'span'> {}

const DropdownMenuShortcut = ({
  className,
  ...rest
}: DropdownMenuShortcutProps) => (
  <span
    data-slot="dropdown-menu-shortcut"
    { ...rest }
    className={classNames(
      'j-dropdown-menu-shortcut',
      'ml-auto shrink-0 font-mono text-code whitespace-nowrap',
      'text-muted-foreground',
      className,
    )}
  />
);

DropdownMenuShortcut.displayName = 'DropdownMenu.Shortcut';

export default DropdownMenuShortcut;
