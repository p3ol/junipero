import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { type LogoProduct, productNames } from './products';
import Mark from './Mark';

export declare interface LogoLockupProps
  extends ComponentPropsWithRef<'span'> {
  cx?: boolean;
  product?: LogoProduct;
  size?: number;
}

const LogoLockup = ({
  className,
  cx,
  product = 'poool',
  size = 40,
  style,
  ...rest
}: LogoLockupProps) => (
  <span
    role="img"
    aria-label={productNames[product] + (cx ? ' CX' : '')}
    data-slot="logo-lockup"
    data-product={product}
    { ...rest }
    className={classNames(
      'j-logo-lockup',
      'inline-flex shrink-0 items-center font-display text-foreground',
      'leading-none tracking-[-0.035em] whitespace-nowrap',
      className,
    )}
    style={{ gap: size * 0.3, fontSize: size * 0.75, ...style }}
  >
    <Mark aria-hidden="true" product={product} size={size} />
    <span
      data-slot="logo-lockup-name"
      className={classNames('j-logo-lockup-name', ['poool', 'darwin'].includes(product)
        ? 'font-medium' : 'font-normal')}
    >
      { productNames[product] }
      { cx && <span className="font-normal"> CX</span> }
    </span>
  </span>
);

LogoLockup.displayName = 'Logo.Lockup';

export default LogoLockup;
