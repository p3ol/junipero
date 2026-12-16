import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

export declare interface AlertTitleProps extends ComponentPropsWithRef<'div'> {
  asChild?: boolean;
}

const AlertTitle = ({ asChild, className, ...rest }: AlertTitleProps) => {
  const Comp = asChild ? Slot : 'div';

  return (
    <Comp
      data-slot="alert-title"
      { ...rest }
      className={classNames(
        'j-alert-title',
        'col-start-2 row-start-1 text-sm font-medium text-foreground',
        className,
      )}
    />
  );
};

AlertTitle.displayName = 'Alert.Title';

export default AlertTitle;
