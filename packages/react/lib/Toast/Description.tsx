import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Description } from '@radix-ui/react-toast';

export declare interface ToastDescriptionProps
  extends ComponentPropsWithRef<typeof Description> {}

const ToastDescription = ({ className, ...rest }: ToastDescriptionProps) => (
  <Description
    data-slot="toast-description"
    { ...rest }
    className={classNames(
      'j-toast-description',
      'col-start-2 row-start-2 text-small text-muted-foreground',
      '[[data-slot=toast-title]~&]:mt-0.5',
      className,
    )}
  />
);

ToastDescription.displayName = 'Toast.Description';

export default ToastDescription;
