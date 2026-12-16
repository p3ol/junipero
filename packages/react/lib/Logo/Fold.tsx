import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { type LogoProduct, getLogoBackground, productNames } from './products';
import LogoGrain from './Grain';

export declare interface LogoFoldProps extends ComponentPropsWithRef<'div'> {
  product?: LogoProduct;
  ratio?: number;
}

const LogoFold = ({
  children,
  className,
  product = 'poool',
  ratio = 16 / 9,
  style,
  ...rest
}: LogoFoldProps) => (
  <div
    role={children ? undefined : 'img'}
    aria-label={children ? undefined : productNames[product]}
    data-slot="logo-fold"
    data-product={product}
    { ...rest }
    className={classNames(
      'j-logo-fold',
      'relative isolate w-full rounded-2xl text-tile-light',
      className,
    )}
    style={{
      aspectRatio: ratio,
      background: getLogoBackground(product),
      ...style,
    }}
  >
    <LogoGrain className="-z-10" frequency={0.8} radius={16} />
    { children }
  </div>
);

LogoFold.displayName = 'Logo.Fold';

export default LogoFold;
