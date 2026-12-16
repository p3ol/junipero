import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Close } from '@radix-ui/react-dialog';

export declare interface DialogCloseProps
  extends ComponentPropsWithRef<typeof Close> {}

const DialogClose = ({
  className,
  ...rest
}: DialogCloseProps) => (
  <Close
    data-slot="dialog-close"
    { ...rest }
    className={classNames('j-dialog-close', className)}
  />
);

DialogClose.displayName = 'Dialog.Close';

export default DialogClose;
