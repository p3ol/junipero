import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

import { CircleCheck, CircleX, Info, TriangleAlert } from '../icons';
import { useAlert } from './context';

export declare interface AlertIconProps extends ComponentPropsWithRef<'span'> {
  asChild?: boolean;
}

const AlertIcon = ({
  asChild,
  children,
  className,
  ...rest
}: AlertIconProps) => {
  const { variant } = useAlert();
  const Comp = asChild ? Slot : 'span';

  return (
    <Comp
      data-slot="alert-icon"
      { ...rest }
      className={classNames(
        'j-alert-icon',
        'col-start-1 row-span-2 row-start-1 mr-3 flex shrink-0 pt-0.5',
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

AlertIcon.displayName = 'Alert.Icon';

export default AlertIcon;
