import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Description } from '@radix-ui/react-dialog';

export declare interface DialogDescriptionProps
  extends ComponentPropsWithRef<typeof Description> {}

const DialogDescription = ({ className, ...rest }: DialogDescriptionProps) => (
  <Description
    data-slot="dialog-description"
    { ...rest }
    className={classNames('j-dialog-description', 'text-small text-muted-foreground', className)}
  />
);

DialogDescription.displayName = 'Dialog.Description';

export default DialogDescription;
