import { type ComponentPropsWithRef, useEffect, useState } from 'react';
import { classNames } from '@junipero/core';

import { getPrismBackground } from './utils';

export declare type PrismBackgroundIntensity = 'strong' | 'soft';

export declare interface PrismBackgroundProps
  extends ComponentPropsWithRef<'div'> {
  blur?: number;
  intensity?: PrismBackgroundIntensity;
  random?: boolean;
  seed?: string | number;
}

const PrismBackground = ({
  blur = 80,
  className,
  intensity = 'strong',
  random,
  seed,
  style,
  ...rest
}: PrismBackgroundProps) => {
  const [randomSeed, setRandomSeed] = useState<number>();

  useEffect(() => {
    setRandomSeed(random ? Math.random() : undefined);
  }, [random]);

  return (
    <div
      aria-hidden="true"
      data-slot="prism-background"
      data-intensity={intensity}
      { ...rest }
      className={classNames(
        'j-prism-background',
        'pointer-events-none absolute -z-10 rounded-full',
        className,
      )}
      style={{
        ...getPrismBackground(random ? randomSeed ?? seed : seed),
        filter: `blur(${blur}px)`,
        opacity: intensity === 'soft' ? 0.35 : 0.7,
        ...style,
      }}
    />
  );
};

PrismBackground.displayName = 'PrismBackground';

export { getPrismBackground, type PrismBackgroundStyle } from './utils';

export default PrismBackground;
