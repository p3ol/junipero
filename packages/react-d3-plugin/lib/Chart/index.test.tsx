import type { ReactNode } from 'react';
import { createRef } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { closestIndexTo } from '@junipero/core';
import { vi } from 'vitest';

import type { AxisObject } from '../Axis';
import Bar from '../Bar';
import Curve from '../Curve';
import Marker from '../Marker';
import Chart from '.';

const dates = [
  new Date('2020-10-01T00:00:00.000Z'),
  new Date('2020-10-02T00:00:00.000Z'),
  new Date('2020-10-03T00:00:00.000Z'),
];

const axis: AxisObject[] = [{
  type: 'axisBottom',
  scale: 'scaleTime',
  data: dates,
  findSelectionIndex: (position: Date) => closestIndexTo(position, dates),
  parseTitle: (d: Date) => d.toISOString(),
  ticks: null,
}, {
  type: 'axisLeft',
  scale: 'scaleLinear',
  data: [10, 50, 30],
  grid: true,
  min: 0,
  tickSize: 20,
}];

const barAxis: AxisObject[] = [{
  type: 'axisBottom',
  scale: 'scaleBand',
  data: dates,
  ticks: null,
}, {
  type: 'axisLeft',
  scale: 'scaleLinear',
  min: 0,
  max: 100,
  data: [
    { free: 10, premium: 20, trial: 5, legacy: 5, other: 1 },
    { free: 20, premium: 30, trial: 10, legacy: 5, other: 2 },
    { free: 30, premium: 40, trial: 15, legacy: 5, other: 3 },
  ],
}];

const renderChart = (children: ReactNode, axis_ = axis) => render(
  <Chart width={1000} height={500} axis={axis_}>
    { children }
  </Chart>
);

const getSlot = (elmt: Element, slot: string) =>
  elmt.querySelector(`[data-slot="${slot}"]`);

const getFills = (container: HTMLElement) => Array
  .from(container.querySelectorAll('[fill], [stroke], [stop-color]'))
  .flatMap(e => ['fill', 'stroke', 'stop-color']
    .map(attr => e.getAttribute(attr))
    .filter(Boolean)
  );

describe('<Chart />', () => {
  const getComputedStyle = globalThis.getComputedStyle;

  beforeEach(() => {
    vi.spyOn(globalThis, 'getComputedStyle')
      .mockImplementation((elmt: Element) => elmt instanceof SVGSVGElement
        ? {
          width: '1000',
          height: '500',
          paddingLeft: '0',
          paddingRight: '0',
          paddingTop: '0',
          paddingBottom: '0',
        } as CSSStyleDeclaration
        : getComputedStyle(elmt)
      );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('should render', () => {
    const { container } = renderChart(
      <>
        <Marker xAxisIndex={0} yAxisIndexes={[1]} />
        <Curve type="area" xAxisIndex={0} yAxisIndex={1} />
      </>
    );

    expect(container).toMatchSnapshot();
  });

  it('should forward ref to the svg element', () => {
    const ref = createRef<SVGSVGElement>();

    render(<Chart ref={ref} axis={axis} />);

    expect(ref.current).toBeInstanceOf(SVGSVGElement);
    expect(ref.current.dataset.slot).toBe('chart');
  });

  it('should style axis ticks and grid with theme tokens', () => {
    const { container } = renderChart(null);

    const bottom = container.querySelector('[data-axis="bottom"]');
    const left = container.querySelector('[data-axis="left"]');

    expect(getSlot(bottom, 'chart-axis-ticks').classList)
      .toContain('text-muted-foreground');
    expect(getSlot(bottom, 'chart-axis-ticks').classList).toContain('text-xs');
    expect(getSlot(bottom, 'chart-axis-ticks').classList)
      .toContain('font-mono');
    expect(getSlot(left, 'chart-axis-grid').classList)
      .toContain('[&_line]:stroke-border');
    expect(getSlot(bottom, 'chart-axis-grid')).toBeNull();
  });

  it('should render a solid stroke by default', () => {
    const { container } = renderChart(
      <Curve xAxisIndex={0} yAxisIndex={1} />
    );

    const line = container.querySelector('[data-slot="chart-curve-line"]');

    expect(line.getAttribute('stroke')).toBe('currentColor');
    expect(line.getAttribute('stroke-width')).toBe('2');
    expect(line.hasAttribute('stroke-dasharray')).toBe(false);
    expect(line.getAttribute('d')).toMatch(/^M/);
    expect(container.querySelector('[data-slot="chart-curve-area"]'))
      .toBeNull();
    expect(container.querySelector('defs')).toBeNull();
  });

  it('should render dashed and dotted strokes', () => {
    const { container } = renderChart(
      <>
        <Curve
          strokeStyle="dashed"
          strokeWidth={3}
          xAxisIndex={0}
          yAxisIndex={1}
        />
        <Curve strokeStyle="dotted" xAxisIndex={0} yAxisIndex={1} />
      </>
    );

    const [dashed, dotted] = Array.from(
      container.querySelectorAll('[data-slot="chart-curve-line"]')
    );

    expect(dashed.getAttribute('stroke-dasharray')).toBe('9 6');
    expect(dashed.getAttribute('stroke-width')).toBe('3');
    expect(dotted.getAttribute('stroke-dasharray')).toBe('0 4');
    expect(dotted.getAttribute('stroke-linecap')).toBe('round');
  });

  it('should fill areas with a gradient by default', () => {
    const { container } = renderChart(
      <Curve type="area" xAxisIndex={0} yAxisIndex={1} />
    );

    const area = container.querySelector('[data-slot="chart-curve-area"]');
    const gradient = container.querySelector('linearGradient');

    expect(gradient).toBeTruthy();
    expect(area.getAttribute('fill')).toBe(`url(#${gradient.id})`);
    expect(Array.from(gradient.querySelectorAll('stop'))
      .map(s => s.getAttribute('stop-color')))
      .toEqual(['currentColor', 'currentColor']);
  });

  it('should support area fill styles', () => {
    const { container } = renderChart(
      <>
        <Curve
          type="area"
          fillStyle="hatched"
          xAxisIndex={0}
          yAxisIndex={1}
        />
        <Curve
          type="area"
          fillStyle="dotted"
          xAxisIndex={0}
          yAxisIndex={1}
        />
        <Curve
          type="area"
          fillStyle="solid"
          xAxisIndex={0}
          yAxisIndex={1}
        />
        <Curve
          type="area"
          fillStyle="none"
          xAxisIndex={0}
          yAxisIndex={1}
        />
      </>
    );

    const [hatched, dotted, solid, none] = Array.from(
      container.querySelectorAll('[data-slot="chart-curve"]')
    );

    const hatchedPattern = hatched.querySelector('pattern');
    const dottedPattern = dotted.querySelector('pattern');

    expect(hatchedPattern.getAttribute('data-fill-style')).toBe('hatched');
    expect(getSlot(hatched, 'chart-curve-area').getAttribute('fill'))
      .toBe(`url(#${hatchedPattern.id})`);
    expect(dottedPattern.getAttribute('data-fill-style')).toBe('dotted');
    expect(getSlot(dotted, 'chart-curve-area').getAttribute('fill'))
      .toBe(`url(#${dottedPattern.id})`);
    expect(solid.querySelector('defs')).toBeNull();
    expect(getSlot(solid, 'chart-curve-area').getAttribute('fill'))
      .toBe('currentColor');
    expect(getSlot(none, 'chart-curve-area')).toBeNull();
    expect(getSlot(none, 'chart-curve-line')).toBeTruthy();
  });

  it('should use unique pattern ids and not duplicate them on ' +
    're-render', () => {
    const children = (
      <>
        <Curve type="area" xAxisIndex={0} yAxisIndex={1} />
        <Curve type="area" xAxisIndex={0} yAxisIndex={1} />
        <Bar
          fillStyle={['hatched', 'dotted']}
          xAxisIndex={2}
          yAxisIndex={3}
        />
      </>
    );
    const { container, rerender } = render(
      <Chart width={1000} height={500} axis={[...axis, ...barAxis]}>
        { children }
      </Chart>
    );

    const getIds = () => Array
      .from(container.querySelectorAll('[data-slot="chart-pattern"]'))
      .map(p => p.id);

    const ids = getIds();

    expect(ids).toHaveLength(4);
    expect(new Set(ids).size).toBe(4);
    ids.forEach(id => {
      expect(id).toMatch(/^[\w-]+$/);
      expect(container.querySelectorAll(`[fill="url(#${id})"]`))
        .toHaveLength(1);
    });

    rerender(
      <Chart width={1000} height={600} axis={[...axis, ...barAxis]}>
        { children }
      </Chart>
    );

    expect(getIds()).toEqual(ids);
  });

  it('should color bar series with foreground then prism colors', () => {
    const { container } = renderChart(
      <Bar xAxisIndex={0} yAxisIndex={1} />,
      barAxis,
    );

    const series = Array.from(
      container.querySelectorAll('[data-slot="chart-bar-serie"]')
    );

    expect(series.map(s => s.getAttribute('data-serie')))
      .toEqual(['free', 'premium', 'trial', 'legacy', 'other']);
    expect(series.map(s => s.getAttribute('data-fill-style')))
      .toEqual(['solid', 'solid', 'solid', 'solid', 'solid']);
    expect(series.map(s => s.getAttribute('class'))).toEqual([
      'j-chart-bar-serie text-foreground',
      'j-chart-bar-serie text-prism-pink',
      'j-chart-bar-serie text-prism-violet',
      'j-chart-bar-serie text-prism-blue',
      'j-chart-bar-serie text-prism-cyan',
    ]);
    expect(series[0].getAttribute('fill')).toBe('currentColor');
    expect(series[0].getAttribute('stroke')).toBe('none');
    expect(series[0].querySelectorAll('[data-slot="chart-bar-rect"]'))
      .toHaveLength(3);
  });

  it('should color curves from their serie index', () => {
    const { container } = renderChart(
      <>
        <Curve xAxisIndex={0} yAxisIndex={1} />
        <Curve xAxisIndex={0} yAxisIndex={1} serieIndex={1} />
        <Curve xAxisIndex={0} yAxisIndex={1} serieIndex={7} />
      </>
    );

    const curves = Array.from(
      container.querySelectorAll('[data-slot="chart-curve"]')
    );

    expect(curves[0].classList).toContain('text-foreground');
    expect(curves[1].classList).toContain('text-prism-pink');
    expect(curves[2].classList).toContain('text-prism-pink');
  });

  it('should allow to set bar fill styles', () => {
    const { container } = renderChart(
      <>
        <Bar fillStyle="outline" xAxisIndex={0} yAxisIndex={1} />
        <Bar
          fillStyle={['dotted', 'solid']}
          xAxisIndex={0}
          yAxisIndex={1}
        />
      </>,
      barAxis,
    );

    const [outline, custom] = Array.from(
      container.querySelectorAll('[data-slot="chart-bar"]')
    );

    expect(Array.from(
      outline.querySelectorAll('[data-slot="chart-bar-serie"]')
    ).map(s => s.getAttribute('data-fill-style')))
      .toEqual(['outline', 'outline', 'outline', 'outline', 'outline']);
    expect(Array.from(
      custom.querySelectorAll('[data-slot="chart-bar-serie"]')
    ).map(s => s.getAttribute('data-fill-style')))
      .toEqual(['dotted', 'solid', 'solid', 'solid', 'solid']);
  });

  it('should only use the current color and theme tokens', () => {
    const { container } = renderChart(
      <>
        <Curve type="area" xAxisIndex={0} yAxisIndex={1} />
        <Curve
          type="area"
          fillStyle="hatched"
          strokeStyle="dashed"
          xAxisIndex={0}
          yAxisIndex={1}
        />
        <Bar xAxisIndex={2} yAxisIndex={3} />
      </>,
      [...axis, ...barAxis],
    );

    expect(container.innerHTML).not.toMatch(/#[\da-f]{3,8}\b/i);
    expect(container.innerHTML).not.toMatch(/(rgb|hsl)a?\(/i);
    expect(container.innerHTML).not.toMatch(/--main-color|junipero/);
    getFills(container).forEach(value => {
      expect(value).toMatch(/^(currentColor|none|url\(#[\w-]+\))$/);
    });
  });

  it('should display marker, curve dot and tooltip on mouse move', () => {
    const { container } = renderChart(
      <>
        <Marker
          xAxisIndex={0}
          yAxisIndexes={[1]}
          tooltip={({ xIndex }) => `Value: ${axis[1].data[xIndex]}`}
          tooltipProps={{ className: 'custom' }}
        />
        <Curve xAxisIndex={0} yAxisIndex={1} />
      </>
    );

    expect(container.querySelector('[data-slot="chart-marker"]'))
      .toBeNull();

    fireEvent.mouseMove(container.querySelector('svg'), {
      clientX: 990,
      clientY: 100,
    });

    const marker = getSlot(container, 'chart-marker');

    expect(marker.classList).toContain('pointer-events-none');
    expect(getSlot(marker, 'chart-marker-line').getAttribute('stroke'))
      .toBe('currentColor');
    expect(getSlot(container, 'chart-curve-dot').firstElementChild
      .getAttribute('fill')).toBe('currentColor');

    const tooltip = screen.getByRole('tooltip');

    expect(tooltip.textContent).toBe('Value: 30');
    expect(tooltip.getAttribute('data-slot')).toBe('chart-tooltip');
    expect(Array.from(tooltip.classList)).toEqual(expect.arrayContaining([
      'bg-popover',
      'border-border',
      'shadow-popover',
      'rounded-md',
      'text-xs',
      'custom',
    ]));
    expect(tooltip.parentElement).toBe(document.body);
    expect(tooltip.style.left).toBe('0px');
    expect(tooltip.style.top).toBe('-10px');

    fireEvent.mouseOut(container.querySelector('svg'));

    expect(container.querySelector('[data-slot="chart-marker"]'))
      .toBeNull();
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('should display a bar tooltip on mouse move', () => {
    const { container } = renderChart(
      <Bar
        xAxisIndex={0}
        yAxisIndex={1}
        tooltip={({ xIndex }) => `Index: ${xIndex}`}
      />,
      barAxis,
    );

    fireEvent.mouseMove(container.querySelector('svg'), {
      clientX: 10,
      clientY: 100,
    });

    expect(screen.getByRole('tooltip').textContent).toBe('Index: 0');
  });
});
