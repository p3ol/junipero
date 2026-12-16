import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface CardContentProps
  extends ComponentPropsWithRef<'div'> {}

const CardContent = ({ className, ...rest }: CardContentProps) => (
  <div
    data-slot="card-content"
    { ...rest }
    className={classNames('j-card-content', 'px-5 pb-5 first:pt-5', className)}
  />
);

CardContent.displayName = 'Card.Content';

export default CardContent;
