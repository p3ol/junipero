import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Close } from '@radix-ui/react-toast';

import { X } from '../icons';

export declare interface ToastCloseProps
  extends ComponentPropsWithRef<typeof Close> {}

const ToastClose = ({ children, className, ...rest }: ToastCloseProps) => (
  <Close
    aria-label="Close"
    data-slot="toast-close"
    { ...rest }
    className={classNames(
      'j-toast-close',
      'col-start-4 row-span-2 row-start-1 -mr-1 ml-2',
      'inline-flex size-6 shrink-0 cursor-pointer items-center',
      'justify-center rounded-md text-muted-foreground outline-none',
      'transition-colors hover:text-foreground',
      'focus-visible:ring-2 focus-visible:ring-ring',
      'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      className,
    )}
  >
    { children ?? <X size={14} /> }
  </Close>
);

ToastClose.displayName = 'Toast.Close';

export default ToastClose;
