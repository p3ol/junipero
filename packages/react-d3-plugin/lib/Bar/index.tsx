import {
  type ComponentPropsWithRef,
  type ReactNode,
  useMemo,
  useRef,
} from 'react';
import { classNames } from '@junipero/core';
import * as d3 from 'd3';

import { useChart } from '../hooks';
import { getSerieColorClassName, scaleBandInvert } from '../utils';
import { FillPattern, hasPattern, usePatternId } from '../patterns';
import ChartTooltip, { type ChartTooltipProps } from '../Tooltip';

export declare type BarFillStyle = 'solid' | 'hatched' | 'dotted' | 'outline';

export declare interface BarProps extends Omit<
  ComponentPropsWithRef<'g'>,
  'offset' | 'order'
> {
  xAxisIndex: number;
  yAxisIndex: number;
  minBarWidth?: number;
  fillStyle?: BarFillStyle | BarFillStyle[];
  tooltip?(opts: {
    position: number | Date;
    xIndex: number;
  }): ReactNode;
  tooltipProps?: Omit<ChartTooltipProps, 'anchor'>;
  order?(series: d3.Series<any, any>): number[];
  offset?(series: d3.Series<any, any>, order: Iterable<number>): void;
}

const Bar = ({
  className,
  tooltipProps,
  xAxisIndex,
  yAxisIndex,
  minBarWidth = 15,
  fillStyle,
  tooltip,
  order = d3.stackOrderNone,
  offset = d3.stackOffsetNone,
  ...rest
}: BarProps) => {
  const anchorRef = useRef<SVGGElement>(null);
  const patternId = usePatternId();
  const { axis, cursor } = useChart();
  const xAxis = axis?.[xAxisIndex];
  const yAxis = axis?.[yAxisIndex];

  const { position, xIndex } = useMemo(() => {
    if (!xAxis || !cursor) {
      return {
        position: null,
        xIndex: null,
      };
    }

    const xIndex = scaleBandInvert(xAxis.range as d3.ScaleBand<Date>)(cursor.x);
    const position = xAxis.range.domain()[xIndex];

    return { position, xIndex };
  }, [cursor, xAxis]);

  const barStacks = useMemo(() => {
    if (!xAxis || !yAxis) {
      return [];
    }

    return d3
      .stack()
      .order(order)
      .offset(offset)
      .keys(
        yAxis.stackKeys || Object.keys(yAxis.data?.[0] || [])
      )(yAxis.data as Record<string, number>[]);
  }, [xAxis, yAxis, order, offset]);

  const barWidth = useMemo(() => (
    (xAxis?.domain as ReturnType<typeof d3.scaleBand>)
      ?.bandwidth() > minBarWidth
      ? (xAxis?.domain as ReturnType<typeof d3.scaleBand>)?.bandwidth()
      : minBarWidth
  ), [xAxis?.domain, minBarWidth]);

  if (!xAxis || !yAxis) {
    return null;
  }

  return (
    <>
      <g
        data-slot="chart-bar"
        { ...rest }
        className={classNames('j-chart-bar', 'pointer-events-none', className)}
      >
        { barStacks.map((barStack, i) => {
          const serieFillStyle: BarFillStyle = (
            Array.isArray(fillStyle) ? fillStyle[i] : fillStyle
          ) ?? 'solid';
          const seriePatternId = `${patternId}-${i}`;

          return (
            <g
              key={barStack.key}
              data-slot="chart-bar-serie"
              data-serie={barStack.key}
              data-fill-style={serieFillStyle}
              fill={{
                solid: 'currentColor',
                outline: 'none',
              }[serieFillStyle as string] ?? `url(#${seriePatternId})`}
              stroke={serieFillStyle === 'solid' ? 'none' : 'currentColor'}
              strokeWidth={1}
              className={classNames('j-chart-bar-serie', getSerieColorClassName(i))}
            >
              { hasPattern(serieFillStyle) && (
                <defs>
                  <FillPattern
                    id={seriePatternId}
                    fillStyle={serieFillStyle}
                  />
                </defs>
              ) }
              { barStack.map((bar, j) => (
                <rect
                  key={j}
                  data-slot="chart-bar-rect"
                  className="j-chart-bar-rect"
                  width={barWidth}
                  height={yAxis.range(bar[0]) - yAxis.range(bar[1])}
                  x={xAxis.range(xAxis.data?.[j] as Date)}
                  y={yAxis.range(bar[1])}
                />
              )) }
            </g>
          );
        }) }
      </g>
      { tooltip && cursor && (
        <>
          <g
            ref={anchorRef}
            data-slot="chart-bar-cursor"
            className="j-chart-bar-cursor"
            transform={`translate(${cursor.x}, ${cursor.y})`}
          />
          <ChartTooltip { ...tooltipProps } anchor={anchorRef}>
            { tooltip({ position, xIndex }) }
          </ChartTooltip>
        </>
      ) }
    </>
  );
};

Bar.displayName = 'Bar';

export default Bar;
