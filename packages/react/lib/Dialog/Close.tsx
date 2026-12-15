import type { ComponentPropsWithRef } from 'react';
import { Close } from '@radix-ui/react-dialog';

export declare interface DialogCloseProps
  extends ComponentPropsWithRef<typeof Close> {}

const DialogClose = (props: DialogCloseProps) => (
  <Close data-slot="dialog-close" { ...props } />
);

DialogClose.displayName = 'Dialog.Close';

export default DialogClose;
