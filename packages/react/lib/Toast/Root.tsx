import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Root } from '@radix-ui/react-toast';

import { type ToastVariant, ToastContext } from './context';

export declare interface ToastRootProps
  extends ComponentPropsWithRef<typeof Root> {
  variant?: ToastVariant;
}

const ToastRoot = ({
  className,
  variant = 'default',
  ...rest
}: ToastRootProps) => (
  <ToastContext value={variant}>
    <Root
      data-slot="toast"
      data-variant={variant}
      { ...rest }
      className={classNames(
        'j-toast',
        'pointer-events-auto relative grid w-full items-center',
        'grid-cols-[auto_minmax(0,1fr)_auto_auto]',
        'rounded-lg border border-border bg-popover px-4 py-3',
        'text-popover-foreground shadow-popover outline-none',
        'focus-visible:ring-2 focus-visible:ring-ring',
        'data-[state=open]:animate-toast-in',
        'data-[state=closed]:animate-toast-out',
        'data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)',
        'data-[swipe=move]:translate-y-(--radix-toast-swipe-move-y)',
        'data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:translate-y-0',
        'data-[swipe=cancel]:transition-[translate]',
        'data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x)',
        'data-[swipe=end]:translate-y-(--radix-toast-swipe-end-y)',
        className,
      )}
    />
  </ToastContext>
);

ToastRoot.displayName = 'Toast.Root';

export default ToastRoot;
