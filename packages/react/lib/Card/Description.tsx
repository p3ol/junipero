import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface CardDescriptionProps
  extends ComponentPropsWithRef<'p'> {}

const CardDescription = ({ className, ...rest }: CardDescriptionProps) => (
  <p
    data-slot="card-description"
    { ...rest }
    className={classNames('j-card-description', 'text-small text-muted-foreground', className)}
  />
);

CardDescription.displayName = 'Card.Description';

export default CardDescription;
