import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

export declare interface AlertDescriptionProps
  extends ComponentPropsWithRef<'div'> {
  asChild?: boolean;
}

const AlertDescription = ({
  asChild,
  className,
  ...rest
}: AlertDescriptionProps) => {
  const Comp = asChild ? Slot : 'div';

  return (
    <Comp
      data-slot="alert-description"
      { ...rest }
      className={classNames(
        'j-alert-description',
        'col-start-2 row-start-2 text-small text-muted-foreground',
        '[[data-slot=alert-title]~&]:mt-0.5',
        className,
      )}
    />
  );
};

AlertDescription.displayName = 'Alert.Description';

export default AlertDescription;
