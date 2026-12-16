import { type ComponentPropsWithRef, useMemo } from 'react';
import { classNames, startOfDay } from '@junipero/core';
import * as d3 from 'd3';

import { useChart } from '../hooks';
import { FillPattern, hasPattern, usePatternId } from '../patterns';
import { getSerieColorClassName } from '../utils';

export declare type CurveStrokeStyle = 'solid' | 'dashed' | 'dotted';

export declare type CurveFillStyle =
  | 'gradient'
  | 'solid'
  | 'hatched'
  | 'dotted'
  | 'none';

export declare interface CurveProps extends ComponentPropsWithRef<'g'> {
  serie?: (number | Date)[];
  type?: 'line' | 'area';
  curve?: d3.CurveFactory;
  xAxisIndex: number;
  yAxisIndex: number;
  lineCapShift?: number;
  strokeStyle?: CurveStrokeStyle;
  strokeWidth?: number;
  fillStyle?: CurveFillStyle;
  serieIndex?: number;
}

const Curve = ({
  serie,
  className,
  type = 'line',
  curve = d3.curveMonotoneX,
  xAxisIndex,
  yAxisIndex,
  lineCapShift = 0,
  strokeStyle = 'solid',
  strokeWidth = 2,
  fillStyle = 'gradient',
  serieIndex = 0,
  ...rest
}: CurveProps) => {
  const patternId = usePatternId();
  const {
    axis,
    width,
    height,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingBottom,
    cursor,
  } = useChart();
  const xAxis = axis?.[xAxisIndex];
  const yAxis = axis?.[yAxisIndex];
  const hasArea = type === 'area' && fillStyle !== 'none';

  const selected = useMemo(() => {
    if (!xAxis?.range || !xAxis?.findSelectionIndex || !cursor) {
      return null;
    }

    const position = (
      xAxis.range as d3.ScaleTime<number, number, never>
    ).invert(cursor.x);
    const selectionIndex = xAxis.findSelectionIndex(
      position, (xAxis.data as (number | Date)[])
    );

    return [
      xAxis.data[selectionIndex],
      (serie || yAxis?.data || [])[selectionIndex],
    ] as [number | Date, number];
  }, [cursor, xAxis, yAxis, serie]);

  const { line, area } = useMemo(() => {
    if (!xAxis || !yAxis) {
      return {};
    }

    const yData = xAxis.data.map((d, i) => [
      d,
      ((serie as [number, number]) || yAxis.data || [])[i],
    ]) as [number | Date, number][];
    const isMonoData = yData.length === 1;
    const data = isMonoData ? [...yData, ...yData] : yData;
    const getX = (d: [number | Date, number], i: number) => isMonoData
      ? Math.min(width - paddingRight - paddingLeft, i * width) -
        lineCapShift
      : (xAxis.range as d3.ScaleLinear<number, number>)(
        xAxis.scale === 'scaleTime' ? startOfDay(d[0]) : d[0]
      ) - paddingLeft - lineCapShift;

    return {
      line: d3
        .line<[number | Date, number]>()
        .curve(curve)
        .x(getX)
        .y(d => yAxis.range(d[1] as any))(data),
      area: hasArea
        ? d3
          .area<[number | Date, number]>()
          .curve(curve)
          .x(getX)
          .y0(height - paddingTop - paddingBottom)
          .y1(d => yAxis.range(d[1] ?? 0 as any))(data)
        : null,
    };
  }, [
    xAxis,
    yAxis,
    height,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingBottom,
    width,
    hasArea,
    lineCapShift,
    serie,
    curve,
  ]);

  return (
    <g
      data-slot="chart-curve"
      data-type={type}
      data-stroke-style={strokeStyle}
      data-fill-style={type === 'area' ? fillStyle : undefined}
      data-serie-index={serieIndex}
      { ...rest }
      className={classNames(
        'j-chart-curve',
        'pointer-events-none',
        getSerieColorClassName(serieIndex),
        className,
      )}
    >
      { hasArea && hasPattern(fillStyle) && (
        <defs>
          <FillPattern
            id={patternId}
            fillStyle={fillStyle}
            opacity={0.5}
          />
        </defs>
      ) }
      <g>
        { hasArea && (
          <path
            data-slot="chart-curve-area"
            className="j-chart-curve-area"
            d={area}
            stroke="none"
            fill={fillStyle === 'solid'
              ? 'currentColor'
              : `url(#${patternId})`}
            fillOpacity={fillStyle === 'solid' ? 0.15 : undefined}
          />
        ) }

        <path
          data-slot="chart-curve-line"
          className="j-chart-curve-line"
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={{
            dashed: `${strokeWidth * 3} ${strokeWidth * 2}`,
            dotted: `0 ${strokeWidth * 2}`,
          }[strokeStyle as string]}
        />
      </g>
      { selected && (
        <g
          data-slot="chart-curve-dot"
          className="j-chart-curve-dot"
          transform={
            'translate(' +
              (
                (xAxis?.range?.(xAxis.scale === 'scaleTime'
                  ? startOfDay(selected[0])
                  : selected[0] as any
                ) || 0) - paddingLeft - lineCapShift
              ) +
              ', ' +
              (yAxis?.range?.(selected[1] as any) || 0) +
            ')'
          }
        >
          <circle
            r={strokeWidth + 3}
            fill="currentColor"
            strokeWidth={2}
            className="stroke-background"
          />
        </g>
      ) }
    </g>
  );
};

Curve.displayName = 'Curve';

export default Curve;
