import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Trigger } from '@radix-ui/react-dropdown-menu';

import { useDropdownMenu } from './context';

export declare interface DropdownMenuTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {}

const DropdownMenuTrigger = ({
  disabled,
  onKeyDown,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  className,
  ...rest
}: DropdownMenuTriggerProps) => {
  const menu = useDropdownMenu();

  return (
    <Trigger
      data-slot="dropdown-menu-trigger"
      data-trigger={menu?.trigger}
      { ...rest }
      className={classNames('j-dropdown-menu-trigger', className)}
      disabled={disabled || menu?.disabled}
      onPointerDown={e => {
        onPointerDown?.(e);

        if (
          menu?.trigger === 'manual' ||
          (menu?.trigger === 'hover' && e.pointerType === 'mouse')
        ) {
          e.preventDefault();
        }
      }}
      onKeyDown={e => {
        onKeyDown?.(e);

        if (menu?.trigger === 'manual') {
          e.preventDefault();
        }
      }}
      onPointerEnter={e => {
        onPointerEnter?.(e);

        if (menu?.trigger === 'hover' && e.pointerType === 'mouse') {
          menu.onHoverStart();
        }
      }}
      onPointerLeave={e => {
        onPointerLeave?.(e);

        if (menu?.trigger === 'hover' && e.pointerType === 'mouse') {
          menu.onHoverEnd();
        }
      }}
    />
  );
};

DropdownMenuTrigger.displayName = 'DropdownMenu.Trigger';

export default DropdownMenuTrigger;
