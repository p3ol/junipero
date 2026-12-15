import type { ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';
import * as d3 from 'd3';
import {
  classNames,
  closestIndexTo,
  startOfMonth,
  startOfYear,
} from '@junipero/core';

import type { AxisObject } from '../Axis';
import Chart from '.';
import Bar from '../Bar';
import Curve from '../Curve';
import Marker from '../Marker';

export default { title: 'react-d3-plugin/Chart' };

const data: [Date, number][] = [
  [new Date('2020-01-01'), 10],
  [new Date('2020-01-02'), 50],
  [new Date('2020-01-03'), 30],
  [new Date('2020-01-04'), 40],
  [new Date('2020-01-05'), 20],
];

const alternativeData: [Date, number][] = [
  [new Date('2020-01-01'), 4000],
  [new Date('2020-01-02'), 2000],
  [new Date('2020-01-03'), 5000],
  [new Date('2020-01-04'), 3000],
  [new Date('2020-01-05'), 7000],
];

const barData: [Date, {
  free: number;
  premium: number;
  trial: number;
  legacy: number;
}][] = [
  [new Date('2020-01-01'), { free: 27, premium: 43, trial: 20, legacy: 10 }],
  [new Date('2020-01-02'), { free: 16, premium: 54, trial: 18, legacy: 12 }],
  [new Date('2020-01-03'), { free: 39, premium: 31, trial: 22, legacy: 8 }],
  [new Date('2020-01-04'), { free: 41, premium: 29, trial: 21, legacy: 9 }],
  [new Date('2020-01-05'), { free: 17, premium: 53, trial: 25, legacy: 5 }],
];

const axis: [
  AxisObject<Date[]>,
  AxisObject<number[]>,
  AxisObject<number[]>,
] = [{
  type: 'axisBottom',
  scale: 'scaleTime',
  data: data.map(d => d[0]),
  findSelectionIndex: (position: Date) =>
    closestIndexTo(position, data.map(d => d[0])),
  parseTitle: (d: Date) => d.toLocaleDateString(),
  ticks: null,
}, {
  type: 'axisLeft',
  scale: 'scaleLinear',
  data: data.map(d => d[1]),
  grid: true,
  min: 0,
  tickSize: 20,
  parseTitle: d => `${d}%`,
}, {
  type: 'axisRight',
  scale: 'scaleLinear',
  data: alternativeData.map(d => d[1]),
  tickSize: 20,
  min: 0,
}];

const barAxis: [
  AxisObject<Date[]>,
  AxisObject<typeof barData[number][1][]>,
] = [{
  type: 'axisBottom',
  scale: 'scaleBand',
  data: barData.map(d => d[0]),
  parseTitle: (d: Date) => d?.toLocaleDateString(),
  ticks: null,
}, {
  type: 'axisLeft',
  scale: 'scaleLinear',
  grid: true,
  min: 0,
  max: 100,
  data: barData.map(d => d[1]),
}];

const Wrapper = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={classNames(
      'flex flex-col gap-4 rounded-xl border border-border bg-card',
      'pt-5 pr-8 pb-24 pl-16 text-card-foreground',
      className,
    )}
  >
    { children }
  </div>
);

const SeriesChart = () => (
  <Chart
    width={800}
    height={320}
    axis={axis}
    style={{ paddingRight: 50 }}
  >
    <Marker xAxisIndex={0} yAxisIndexes={[1, 2]} />
    <Curve type="area" xAxisIndex={0} yAxisIndex={1} />
    <Curve
      strokeStyle="dashed"
      xAxisIndex={0}
      yAxisIndex={2}
      className="text-muted-foreground"
    />
    <Curve
      strokeStyle="dotted"
      serie={data.slice().reverse().map(d => d[1])}
      xAxisIndex={0}
      yAxisIndex={1}
    />
  </Chart>
);

export const Basic = () => (
  <Wrapper>
    <Chart
      width={1000}
      height={500}
      axis={axis.slice(0, 2)}
    >
      <Marker
        xAxisIndex={0}
        yAxisIndexes={[1]}
      />
      <Curve
        type="area"
        xAxisIndex={0}
        yAxisIndex={1}
      />
    </Chart>
  </Wrapper>
);

export const DoubleCurves = () => (
  <Wrapper>
    <Chart
      width={1000}
      height={500}
      axis={axis.slice(0, 2)}
    >
      <Marker
        series={[
          data.map(d => d[1]),
          data.slice().reverse().map(d => d[1]),
        ]}
        xAxisIndex={0}
        yAxisIndexes={[1]}
      />
      <Curve
        type="area"
        xAxisIndex={0}
        yAxisIndex={1}
      />
      <Curve
        type="area"
        fillStyle="hatched"
        strokeStyle="dashed"
        serieIndex={1}
        serie={data.slice().reverse().map(d => d[1])}
        xAxisIndex={0}
        yAxisIndex={1}
      />
    </Chart>
  </Wrapper>
);

export const DoubleAxis = () => (
  <Wrapper>
    <Chart
      width={1000}
      height={500}
      axis={axis}
      style={{ paddingRight: 50 }}
    >
      <Marker
        xAxisIndex={0}
        yAxisIndexes={[1, 2]}
      />
      <Curve
        type="area"
        xAxisIndex={0}
        yAxisIndex={1}
      />
      <Curve
        strokeStyle="dashed"
        xAxisIndex={0}
        yAxisIndex={2}
        serieIndex={1}
      />
    </Chart>
  </Wrapper>
);

export const StrokeAndFillStyles = () => (
  <div className="grid grid-cols-2 gap-6">
    { (['gradient', 'solid', 'hatched', 'dotted'] as const)
      .map(fillStyle => (
        <Wrapper key={fillStyle}>
          <span className="text-sm text-muted-foreground">
            fillStyle=&quot;{ fillStyle }&quot;
          </span>
          <Chart width={400} height={200} axis={axis.slice(0, 2)}>
            <Curve
              type="area"
              fillStyle={fillStyle}
              xAxisIndex={0}
              yAxisIndex={1}
            />
          </Chart>
        </Wrapper>
      )) }
    { (['solid', 'dashed', 'dotted'] as const).map(strokeStyle => (
      <Wrapper key={strokeStyle}>
        <span className="text-sm text-muted-foreground">
          strokeStyle=&quot;{ strokeStyle }&quot;
        </span>
        <Chart width={400} height={200} axis={axis.slice(0, 2)}>
          <Curve
            strokeStyle={strokeStyle}
            strokeWidth={3}
            xAxisIndex={0}
            yAxisIndex={1}
          />
        </Chart>
      </Wrapper>
    )) }
  </div>
);

export const Bars = () => (
  <Wrapper>
    <Chart
      width={1000}
      height={500}
      axis={barAxis}
      style={{ paddingRight: 50 }}
      linearDomainMaxMargin={1}
    >
      <Bar
        xAxisIndex={0}
        yAxisIndex={1}
        tooltip={({ xIndex }) => (
          <div className="flex flex-col gap-0.5">
            <div className="font-medium">
              { barAxis[0].data[xIndex]?.toLocaleDateString() }
            </div>
            <div>Free: { barAxis[1].data[xIndex]?.free }</div>
            <div>Premium: { barAxis[1].data[xIndex]?.premium }</div>
            <div>Trial: { barAxis[1].data[xIndex]?.trial }</div>
            <div>Legacy: { barAxis[1].data[xIndex]?.legacy }</div>
          </div>
        )}
      />
    </Chart>
  </Wrapper>
);

export const BarFillStyles = () => (
  <Wrapper>
    <Chart
      width={1000}
      height={500}
      axis={barAxis}
      style={{ paddingRight: 50 }}
      linearDomainMaxMargin={1}
    >
      <Bar
        xAxisIndex={0}
        yAxisIndex={1}
        fillStyle={['outline', 'hatched', 'dotted', 'solid']}
      />
    </Chart>
  </Wrapper>
);

export const Responsive = () => (
  <Wrapper>
    <Chart
      width="calc(100vw - 300px)"
      height="calc(100vh - 300px)"
      axis={axis}
      style={{ paddingRight: 50 }}
    >
      <Marker
        xAxisIndex={0}
        yAxisIndexes={[1, 2]}
      />
      <Curve
        type="area"
        xAxisIndex={0}
        yAxisIndex={1}
      />
      <Curve
        strokeStyle="dashed"
        xAxisIndex={0}
        yAxisIndex={2}
        serieIndex={1}
      />
    </Chart>
  </Wrapper>
);

export const WithTooltip = () => (
  <Wrapper>
    <Chart
      width={1000}
      height={500}
      style={{ paddingRight: 50 }}
      axis={axis}
    >
      <Marker
        xAxisIndex={0}
        yAxisIndexes={[1, 2]}
        tooltip={({ xIndex }) => (
          <div className="flex flex-col gap-0.5">
            <div className="font-medium">
              { axis[0].data[xIndex].toLocaleDateString() }
            </div>
            <div>Data: { data[xIndex][1] }</div>
            <div>
              Alternative data: { alternativeData[xIndex][1] }
            </div>
          </div>
        )}
      />
      <Curve
        type="area"
        xAxisIndex={0}
        yAxisIndex={1}
      />
      <Curve
        strokeStyle="dashed"
        xAxisIndex={0}
        yAxisIndex={2}
        serieIndex={1}
      />
    </Chart>
  </Wrapper>
);

export const DarkAndLight = () => (
  <div className="flex flex-col gap-6">
    <Wrapper className="dark">
      <SeriesChart />
    </Wrapper>
    <Wrapper className="light">
      <SeriesChart />
    </Wrapper>
    <Wrapper className="light">
      <Chart
        width={800}
        height={320}
        axis={barAxis}
        linearDomainMaxMargin={1}
      >
        <Bar xAxisIndex={0} yAxisIndex={1} />
      </Chart>
    </Wrapper>
  </div>
);

export const WithGranularity = () => {
  const [granularity, setGranularity] = useState('day');

  const rollup = useCallback((
    data: [Date, number][], opts: { aggregate?: string } = {}
  ) => {
    switch (granularity) {
      case 'year':
      case 'month':
        return Array.from(d3.rollup(
          data,
          v => opts.aggregate === 'mean'
            ? d3.mean(v, d => d[1])
            : d3.sum(v, d => d[1]),
          d => granularity === 'month'
            ? startOfMonth(d[0])
            : startOfYear(d[0])
        ));
      default:
        return data;
    }
  }, [granularity]);

  const data_ = useMemo(() => rollup(data, { aggregate: 'mean' }), [rollup]);
  const alternativeData_ = useMemo(() => rollup(alternativeData), [rollup]);

  const axis_ = useMemo(() => [{
    ...axis[0],
    data: data_.map(d => d[0]),
  }, {
    ...axis[1],
    data: data_.map(d => d[1]),
  }, {
    ...axis[2],
    data: alternativeData_.map(d => d[1]),
  }], [data_, alternativeData_]);

  return (
    <Wrapper>
      <div className="flex items-center justify-end gap-2 text-sm">
        <span className="text-muted-foreground">
          Current: { granularity }
        </span>
        { ['day', 'month', 'year'].map(g => (
          <button
            key={g}
            type="button"
            className="rounded-md border border-border px-2 py-1"
            onClick={() => setGranularity(g)}
          >
            { g }
          </button>
        )) }
      </div>
      <Chart
        width={1000}
        height={500}
        style={{ paddingRight: 50 }}
        axis={axis_}
      >
        <Marker
          xAxisIndex={0}
          yAxisIndexes={[1, 2]}
        />
        <Curve
          type="area"
          xAxisIndex={0}
          yAxisIndex={1}
        />
        <Curve
          strokeStyle="dashed"
          xAxisIndex={0}
          yAxisIndex={2}
          serieIndex={1}
        />
      </Chart>
    </Wrapper>
  );
};
