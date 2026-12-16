import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

export declare interface CardTitleProps extends ComponentPropsWithRef<'h3'> {
  asChild?: boolean;
}

const CardTitle = ({ asChild, className, ...rest }: CardTitleProps) => {
  const Comp = asChild ? Slot : 'h3';

  return (
    <Comp
      data-slot="card-title"
      { ...rest }
      className={classNames('j-card-title', 'text-base font-semibold', className)}
    />
  );
};

CardTitle.displayName = 'Card.Title';

export default CardTitle;
