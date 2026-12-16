import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Overlay } from '@radix-ui/react-dialog';

export declare interface DialogOverlayProps
  extends ComponentPropsWithRef<typeof Overlay> {}

export const getDialogOverlayClassName = (className?: string) => classNames(
  'fixed inset-0 z-50 bg-overlay',
  'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out',
  className,
);

const DialogOverlay = ({ className, ...rest }: DialogOverlayProps) => (
  <Overlay
    data-slot="dialog-overlay"
    { ...rest }
    className={classNames('j-dialog-overlay', getDialogOverlayClassName(className))}
  />
);

DialogOverlay.displayName = 'Dialog.Overlay';

export default DialogOverlay;
