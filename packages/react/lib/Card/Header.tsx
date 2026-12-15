import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface CardHeaderProps
  extends ComponentPropsWithRef<'div'> {}

const CardHeader = ({ className, ...rest }: CardHeaderProps) => (
  <div
    data-slot="card-header"
    { ...rest }
    className={classNames('flex flex-col gap-1 p-5', className)}
  />
);

CardHeader.displayName = 'Card.Header';

export default CardHeader;
