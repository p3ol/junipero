import { useId } from 'react';

export declare type FillPatternStyle = 'gradient' | 'hatched' | 'dotted';

export const usePatternId = () => useId().replace(/[^\w-]/g, '');

export const hasPattern = (
  fillStyle: string
): fillStyle is FillPatternStyle =>
  ['gradient', 'hatched', 'dotted'].includes(fillStyle);

export const FillPattern = ({
  id,
  fillStyle,
  opacity = 1,
}: {
  id: string;
  fillStyle: FillPatternStyle;
  opacity?: number;
}) => {
  switch (fillStyle) {
    case 'gradient':
      return (
        <linearGradient
          id={id}
          data-slot="chart-pattern"
          className="j-chart-pattern"
          data-fill-style={fillStyle}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity={0.3} />
          <stop offset="80%" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      );
    case 'hatched':
      return (
        <pattern
          id={id}
          data-slot="chart-pattern"
          className="j-chart-pattern"
          data-fill-style={fillStyle}
          width={6}
          height={6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1={1}
            y1={0}
            x2={1}
            y2={6}
            stroke="currentColor"
            strokeWidth={1.5}
            strokeOpacity={opacity}
          />
        </pattern>
      );
    default:
      return (
        <pattern
          id={id}
          data-slot="chart-pattern"
          className="j-chart-pattern"
          data-fill-style={fillStyle}
          width={5}
          height={5}
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx={2.5}
            cy={2.5}
            r={1}
            fill="currentColor"
            fillOpacity={opacity}
            stroke="none"
          />
        </pattern>
      );
  }
};
