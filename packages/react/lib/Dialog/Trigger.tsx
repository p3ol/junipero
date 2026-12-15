import type { ComponentPropsWithRef } from 'react';
import { Trigger } from '@radix-ui/react-dialog';

export declare interface DialogTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {}

const DialogTrigger = (props: DialogTriggerProps) => (
  <Trigger data-slot="dialog-trigger" { ...props } />
);

DialogTrigger.displayName = 'Dialog.Trigger';

export default DialogTrigger;
