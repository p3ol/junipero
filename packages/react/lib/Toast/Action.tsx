import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Action } from '@radix-ui/react-toast';

import { getButtonClassName } from '../Button';

export declare interface ToastActionProps
  extends ComponentPropsWithRef<typeof Action> {}

const ToastAction = ({ className, ...rest }: ToastActionProps) => (
  <Action
    data-slot="toast-action"
    data-variant="outline"
    { ...rest }
    className={classNames('j-toast-action', getButtonClassName({
      variant: 'outline',
      size: '1',
      className: classNames(
        'col-start-3 row-span-2 row-start-1 ml-3',
        className,
      ),
    }))}
  />
);

ToastAction.displayName = 'Toast.Action';

export default ToastAction;
