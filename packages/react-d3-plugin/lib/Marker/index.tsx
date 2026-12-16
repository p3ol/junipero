import {
  type ComponentPropsWithRef,
  type ReactNode,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { classNames, startOfDay } from '@junipero/core';
import * as d3 from 'd3';

import { useChart } from '../hooks';
import ChartTooltip, { type ChartTooltipProps } from '../Tooltip';

export declare interface MarkerProps extends ComponentPropsWithRef<'g'> {
  series?: (number | Date)[][] | (number | Date)[];
  xAxisIndex?: number;
  yAxisIndexes?: number[];
  tooltip?(opts: {
    position: number | Date;
    xIndex: number;
  }): ReactNode;
  tooltipProps?: Omit<ChartTooltipProps, 'anchor'>;
  lineCapShift?: number;
}

const Marker = ({
  ref,
  className,
  series,
  yAxisIndexes,
  tooltip,
  tooltipProps,
  xAxisIndex = 0,
  lineCapShift = 0,
  ...rest
}: MarkerProps) => {
  const innerRef = useRef<SVGGElement>(null);
  const {
    axis,
    cursor,
    height,
    paddingBottom,
    paddingTop,
    paddingLeft,
  } = useChart();

  useImperativeHandle(ref, () => innerRef.current);

  const {
    position,
    xIndex,
    x,
    y,
  } = useMemo<{
    position?: number | Date;
    xIndex?: number;
    x: number;
    y: number;
  }>(() => {
    if (!cursor) {
      return { x: 0, y: 0 };
    }

    const xAxis = axis[xAxisIndex];
    const position = (
      xAxis.range as d3.ScaleTime<number, number, never>
    ).invert(cursor.x);

    const xIndex = axis[xAxisIndex]?.findSelectionIndex?.(position);
    const xValue = xAxis?.domain?.(xAxis.scale === 'scaleTime'
      ? startOfDay(xAxis?.data?.[xIndex] as Date)
      : xAxis?.data?.[xIndex] as number);
    const yValue = Math.min(...(series
      ? series.map(s => (yAxisIndexes || [1]).map(i =>
        axis[i]?.domain?.((s as (number | Date)[])[xIndex]) as number
      )).flat()
      : (yAxisIndexes || [1]).map(i =>
        axis[i]?.domain?.(axis[i]?.data?.[xIndex] as number)) as number[]
    ));

    return {
      position,
      xIndex,
      x: xValue as number || 0,
      y: yValue || 0,
    };
  }, [yAxisIndexes, xAxisIndex, series, cursor, axis]);

  if (!cursor) {
    return null;
  }

  return (
    <>
      <g
        data-slot="chart-marker"
        { ...rest }
        ref={innerRef}
        className={classNames('j-chart-marker', 'pointer-events-none', className)}
        transform={`translate(${x - paddingLeft - lineCapShift}, ${y})`}
      >
        <line
          data-slot="chart-marker-line"
          className="j-chart-marker-line"
          x1={0}
          y1={0}
          x2={0}
          y2={height - y - paddingBottom - paddingTop}
          stroke="currentColor"
          strokeWidth={1}
          strokeDasharray="4 4"
        />
      </g>
      { tooltip && (
        <ChartTooltip { ...tooltipProps } anchor={innerRef}>
          { tooltip({ position, xIndex }) }
        </ChartTooltip>
      ) }
    </>
  );
};

Marker.displayName = 'Marker';

export default Marker;
