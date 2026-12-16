import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { productNames } from './products';

export declare interface LogoWordmarkProps
  extends ComponentPropsWithRef<'span'> {
  cx?: boolean;
  product?: 'poool' | 'darwin';
  size?: number;
}

const LogoWordmark = ({
  className,
  cx,
  product = 'poool',
  size = 48,
  style,
  ...rest
}: LogoWordmarkProps) => (
  <span
    role="img"
    aria-label={productNames[product] + (cx ? ' CX' : '')}
    data-slot="logo-wordmark"
    data-product={product}
    { ...rest }
    className={classNames(
      'j-logo-wordmark',
      'inline-block shrink-0 font-display font-medium text-foreground',
      'leading-none tracking-[-0.035em] whitespace-nowrap',
      className,
    )}
    style={{ fontSize: size, ...style }}
  >
    { productNames[product] }
    { cx && <span className="font-normal"> CX</span> }
  </span>
);

LogoWordmark.displayName = 'Logo.Wordmark';

export default LogoWordmark;
