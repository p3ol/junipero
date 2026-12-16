import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface CardFooterProps
  extends ComponentPropsWithRef<'div'> {}

const CardFooter = ({ className, ...rest }: CardFooterProps) => (
  <div
    data-slot="card-footer"
    { ...rest }
    className={classNames(
      'j-card-footer',
      'flex items-center gap-2 border-t border-border p-3',
      className,
    )}
  />
);

CardFooter.displayName = 'Card.Footer';

export default CardFooter;
