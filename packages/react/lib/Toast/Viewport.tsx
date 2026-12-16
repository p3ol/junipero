import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Viewport } from '@radix-ui/react-toast';

export declare type ToastViewportPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export declare interface ToastViewportProps
  extends ComponentPropsWithRef<typeof Viewport> {
  position?: ToastViewportPosition;
}

const ToastViewport = ({
  className,
  position = 'bottom-right',
  ...rest
}: ToastViewportProps) => (
  <Viewport
    data-slot="toast-viewport"
    data-position={position}
    { ...rest }
    className={classNames(
      'j-toast-viewport',
      'fixed z-100 m-0 flex max-h-screen w-full max-w-[432px] list-none',
      'gap-2 p-4 outline-none',
      {
        'top-left': 'top-0 left-0 flex-col-reverse',
        'top-center': 'top-0 left-1/2 -translate-x-1/2 flex-col-reverse',
        'top-right': 'top-0 right-0 flex-col-reverse',
        'bottom-left': 'bottom-0 left-0 flex-col',
        'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2 flex-col',
        'bottom-right': 'bottom-0 right-0 flex-col',
      }[position],
      className,
    )}
  />
);

ToastViewport.displayName = 'Toast.Viewport';

export default ToastViewport;
