import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { type LogoProduct, getLogoBackground, productNames } from './products';
import LogoGrain from './Grain';

export declare interface LogoMarkProps extends ComponentPropsWithRef<'span'> {
  product?: LogoProduct;
  size?: number;
}

const LogoMark = ({
  className,
  product = 'poool',
  size = 64,
  style,
  ...rest
}: LogoMarkProps) => (
  <span
    role="img"
    aria-label={productNames[product]}
    data-slot="logo-mark"
    data-product={product}
    { ...rest }
    className={classNames(
      'j-logo-mark',
      'relative isolate inline-block shrink-0 rounded-[22%]',
      className,
    )}
    style={{
      width: size,
      height: size,
      background: getLogoBackground(product),
      ...style,
    }}
  >
    <LogoGrain frequency={Math.max(0.8, 51.2 / size)} radius="22%" />
  </span>
);

LogoMark.displayName = 'Logo.Mark';

export default LogoMark;
