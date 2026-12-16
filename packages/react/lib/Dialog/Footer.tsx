import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface DialogFooterProps
  extends ComponentPropsWithRef<'div'> {}

const DialogFooter = ({ className, ...rest }: DialogFooterProps) => (
  <div
    data-slot="dialog-footer"
    { ...rest }
    className={classNames(
      'j-dialog-footer',
      'mt-auto flex items-center justify-end gap-2 border-t border-border',
      'px-6 py-4',
      className,
    )}
  />
);

DialogFooter.displayName = 'Dialog.Footer';

export default DialogFooter;
