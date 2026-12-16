import { Fragment, useId } from 'react';
import { classNames } from '@junipero/core';

export declare interface LogoGrainProps {
  className?: string;
  frequency: number;
  radius: string | number;
}

const LogoGrain = ({ className, frequency, radius }: LogoGrainProps) => {
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      data-slot="logo-grain"
      className={classNames(
        'j-logo-grain',
        'pointer-events-none absolute inset-0 size-full mix-blend-overlay',
        className,
      )}
    >
      <filter
        id={id}
        x="0"
        y="0"
        width="100%"
        height="100%"
        colorInterpolationFilters="sRGB"
      >
        { [[0, 0.26], [1, 0.12]].map(([color, alpha], i) => (
          <Fragment key={i}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency={frequency}
              numOctaves={3}
              seed={i + 1}
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values={
                `0 0 0 0 ${color} 0 0 0 0 ${color} 0 0 0 0 ${color} ` +
                '1.8 0 0 0 -0.4'
              }
            />
            <feComponentTransfer result={`grain-${i}`}>
              <feFuncA type="linear" slope={alpha} />
            </feComponentTransfer>
          </Fragment>
        )) }
        <feMerge result="grain">
          <feMergeNode in="grain-0" />
          <feMergeNode in="grain-1" />
        </feMerge>
        <feComposite in="grain" in2="SourceGraphic" operator="in" />
      </filter>
      <rect
        width="100%"
        height="100%"
        rx={radius}
        ry={radius}
        filter={`url(#${id})`}
      />
    </svg>
  );
};

LogoGrain.displayName = 'Logo.Grain';

export default LogoGrain;
