import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Title } from '@radix-ui/react-toast';

export declare interface ToastTitleProps
  extends ComponentPropsWithRef<typeof Title> {}

const ToastTitle = ({ className, ...rest }: ToastTitleProps) => (
  <Title
    data-slot="toast-title"
    { ...rest }
    className={classNames(
      'j-toast-title',
      'col-start-2 row-start-1 text-sm font-medium text-popover-foreground',
      className,
    )}
  />
);

ToastTitle.displayName = 'Toast.Title';

export default ToastTitle;
