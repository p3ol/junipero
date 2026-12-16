import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface DialogHeaderProps
  extends ComponentPropsWithRef<'div'> {}

const DialogHeader = ({ className, ...rest }: DialogHeaderProps) => (
  <div
    data-slot="dialog-header"
    { ...rest }
    className={classNames(
      'j-dialog-header',
      'flex flex-col gap-1.5 px-6 pt-6 pb-3',
      'group-data-[closable=true]/dialog:pr-13',
      className,
    )}
  />
);

DialogHeader.displayName = 'Dialog.Header';

export default DialogHeader;
