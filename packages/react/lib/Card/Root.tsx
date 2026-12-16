import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

export declare interface CardRootProps extends ComponentPropsWithRef<'div'> {
  asChild?: boolean;
}

const CardRoot = ({ asChild, className, ...rest }: CardRootProps) => {
  const Comp = asChild ? Slot : 'div';

  return (
    <Comp
      data-slot="card"
      { ...rest }
      className={classNames(
        'j-card',
        'flex flex-col rounded-xl border border-border bg-card',
        'text-card-foreground',
        className,
      )}
    />
  );
};

CardRoot.displayName = 'Card.Root';

export default CardRoot;
