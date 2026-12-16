import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

import { X } from '../icons';
import { useAlert } from './context';

export declare interface AlertCloseProps
  extends ComponentPropsWithRef<'button'> {
  asChild?: boolean;
}

const AlertClose = ({
  asChild,
  children,
  className,
  onClick,
  ...rest
}: AlertCloseProps) => {
  const { close } = useAlert();
  const Comp = asChild ? Slot : 'button';

  const onClick_ = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);

    if (!e.defaultPrevented) {
      close();
    }
  };

  return (
    <Comp
      type={asChild ? undefined : 'button'}
      aria-label="Close"
      data-slot="alert-close"
      { ...rest }
      className={classNames(
        'j-alert-close',
        'col-start-3 row-span-2 row-start-1 -my-1 -mr-1 ml-2',
        'inline-flex size-6 shrink-0 cursor-pointer items-center',
        'justify-center rounded-md text-muted-foreground outline-none',
        'transition-colors hover:text-foreground',
        'focus-visible:ring-2 focus-visible:ring-ring',
        'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
      onClick={onClick_}
    >
      { children ?? <X /> }
    </Comp>
  );
};

AlertClose.displayName = 'Alert.Close';

export default AlertClose;
