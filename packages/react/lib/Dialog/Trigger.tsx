import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Trigger } from '@radix-ui/react-dialog';

export declare interface DialogTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {}

const DialogTrigger = ({
  className,
  ...rest
}: DialogTriggerProps) => (
  <Trigger
    data-slot="dialog-trigger"
    { ...rest }
    className={classNames('j-dialog-trigger', className)}
  />
);

DialogTrigger.displayName = 'Dialog.Trigger';

export default DialogTrigger;
