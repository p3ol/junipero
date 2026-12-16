import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface DialogBodyProps extends ComponentPropsWithRef<'div'> {}

const DialogBody = ({ className, ...rest }: DialogBodyProps) => (
  <div
    data-slot="dialog-body"
    { ...rest }
    className={classNames(
      'j-dialog-body',
      'flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-1 pb-6 text-sm',
      className,
    )}
  />
);

DialogBody.displayName = 'Dialog.Body';

export default DialogBody;
