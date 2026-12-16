import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Title } from '@radix-ui/react-dialog';

export declare interface DialogTitleProps
  extends ComponentPropsWithRef<typeof Title> {}

const DialogTitle = ({ className, ...rest }: DialogTitleProps) => (
  <Title
    data-slot="dialog-title"
    { ...rest }
    className={classNames(
      'j-dialog-title',
      'font-display text-title font-medium text-popover-foreground',
      className,
    )}
  />
);

DialogTitle.displayName = 'Dialog.Title';

export default DialogTitle;
