import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

import { CircleCheck, CircleX, Info, TriangleAlert } from '../icons';
import { useToastVariant } from './context';

export declare interface ToastIconProps extends ComponentPropsWithRef<'span'> {
  asChild?: boolean;
}

const ToastIcon = ({
  asChild,
  children,
  className,
  ...rest
}: ToastIconProps) => {
  const variant = useToastVariant();
  const Comp = asChild ? Slot : 'span';

  return (
    <Comp
      data-slot="toast-icon"
      { ...rest }
      className={classNames(
        'j-toast-icon',
        'col-start-1 row-span-2 row-start-1 mr-3 flex shrink-0',
        '[&_svg]:size-4',
        {
          default: 'text-foreground',
          info: 'text-info',
          success: 'text-success',
          warning: 'text-warning',
          danger: 'text-danger',
        }[variant],
        className,
      )}
    >
      { children ?? {
        default: <Info />,
        info: <Info />,
        success: <CircleCheck />,
        warning: <TriangleAlert />,
        danger: <CircleX />,
      }[variant] }
    </Comp>
  );
};

ToastIcon.displayName = 'Toast.Icon';

export default ToastIcon;
