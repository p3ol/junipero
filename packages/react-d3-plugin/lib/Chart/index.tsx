import {
  type ComponentPropsWithRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { classNames, mockState, endOfDay, startOfDay } from '@junipero/core';
import * as d3 from 'd3';

import { type ChartContextType, ChartContext } from '../contexts';
import Axis, { type AxisObject } from '../Axis';

export declare interface ChartProps extends ComponentPropsWithRef<'svg'> {
  axis: AxisObject[];
  redrawThreshold?: number;
  linearDomainMaxMargin?: number;
  bandDomainInnerPadding?: number;
  bandDomainOuterPadding?: number;
}

export declare interface ChartState {
  width: number;
  height: number;
  paddingLeft: number;
  paddingRight: number;
  paddingTop: number;
  paddingBottom: number;
  cursor?: { x: number, y: number };
}

const Chart = ({
  ref,
  children,
  className,
  axis: axisProp,
  redrawThreshold = 10,
  linearDomainMaxMargin = 1.3,
  bandDomainInnerPadding = 0.2,
  bandDomainOuterPadding = 0.1,
  ...rest
}: ChartProps) => {
  const innerRef = useRef<SVGSVGElement>(null);
  const [state, dispatch] = useReducer(mockState<ChartState>, {
    width: 0,
    height: 0,
    paddingLeft: 0,
    paddingRight: 0,
    paddingTop: 0,
    paddingBottom: 0,
    cursor: null,
  });

  useImperativeHandle(ref, () => innerRef.current, []);

  const axis = useMemo(() => (axisProp || []).map(a => {
    if (!state.width || !state.height) {
      return null;
    }

    let domain: ReturnType<typeof d3.scaleLinear<number>> |
      ReturnType<typeof d3.scaleTime<number>> |
      ReturnType<typeof d3.scaleBand>;

    switch (a.scale) {
      case 'scaleTime':
        domain = d3.scaleTime().domain(d3.extent(d3.timeDay.range(
          startOfDay(a.min ?? d3.min(a.data as Date[])),
          endOfDay(a.max ?? d3.max(a.data as Date[])),
          1
        )));
        break;
      case 'scaleLinear':
        domain = d3.scaleLinear().domain([
          a.min as number ?? d3.min(a.data as number[]),
          (a.max as number ?? d3.max(a.data as number[])) *
            linearDomainMaxMargin,
        ]);
        break;
      case 'scaleBand':
        domain = d3.scaleBand()
          .domain(a.data as any)
          .paddingInner(bandDomainInnerPadding)
          .paddingOuter(bandDomainOuterPadding);
        break;
      default:
        domain = d3.scaleLinear().domain([
          a.min ?? d3.min(a.data as number[]),
          a.max ?? d3.max(a.data as number[]),
        ]);
    }

    let range: ReturnType<typeof domain.range>;

    switch (a.type) {
      case 'axisBottom':
      case 'axisTop':
        range = domain.range([
          state.paddingLeft,
          state.width - state.paddingRight,
        ]) as ReturnType<typeof domain.range>;
        break;
      default:
        range = domain.range([
          state.height - state.paddingBottom - state.paddingTop,
          -state.paddingTop,
        ]) as ReturnType<typeof domain.range>;
    }

    return { ...a, domain, range } as AxisObject;
  }), [
    axisProp,
    linearDomainMaxMargin,
    bandDomainInnerPadding,
    bandDomainOuterPadding,
    state.width,
    state.height,
    state.paddingLeft,
    state.paddingRight,
    state.paddingTop,
    state.paddingBottom,
  ]);

  const onResize = useCallback(() => {
    const styles = globalThis.getComputedStyle(innerRef.current);
    const rect = innerRef.current.getBoundingClientRect();

    dispatch({
      width: rect.width || innerRef.current.clientWidth ||
        Number(styles.width),
      height: rect.height || innerRef.current.clientHeight ||
        Number(styles.height),
      paddingLeft: parseInt(styles.paddingLeft || '0', 10),
      paddingRight: parseInt(styles.paddingRight || '0', 10),
      paddingTop: parseInt(styles.paddingTop || '0', 10),
      paddingBottom: parseInt(styles.paddingBottom || '0', 10),
    });
  }, []);

  useEffect(() => {
    onResize();

    let timer: ReturnType<typeof setTimeout>;

    const onWindowResize = () => {
      clearTimeout(timer);
      timer = setTimeout(onResize, redrawThreshold);
    };

    globalThis.addEventListener('resize', onWindowResize);

    return () => {
      clearTimeout(timer);
      globalThis.removeEventListener('resize', onWindowResize);
    };
  }, [onResize, redrawThreshold]);

  useEffect(() => {
    const ref = innerRef.current;

    d3
      .select(ref)
      .on('mousemove', (e: MouseEvent) => {
        if (state.width === 0) {
          return;
        }

        const [x, y] = d3.pointer(e);

        dispatch({ cursor: { x, y } });
      })
      .on('mouseout', () => {
        dispatch({ cursor: null });
      });

    return () => {
      d3
        .select(ref)
        .on('mousemove', null)
        .on('mouseout', null);
    };
  }, [state.width]);

  const context = useMemo((): ChartContextType => ({
    axis,
    width: state.width,
    height: state.height,
    paddingLeft: state.paddingLeft,
    paddingRight: state.paddingRight,
    paddingTop: state.paddingTop,
    paddingBottom: state.paddingBottom,
    cursor: state.cursor,
  }), [
    axis,
    state.width,
    state.height,
    state.paddingLeft,
    state.paddingRight,
    state.paddingTop,
    state.paddingBottom,
    state.cursor,
  ]);

  return (
    <ChartContext value={context}>
      <svg
        data-slot="chart"
        { ...rest }
        ref={innerRef}
        className={classNames(
          'j-chart',
          'overflow-visible text-foreground',
          className,
        )}
      >
        { axis.filter(a => !!a).map((a, i) => (
          <Axis key={i} axis={a} />
        )) }
        { children }
      </svg>
    </ChartContext>
  );
};

Chart.displayName = 'Chart';

export default Chart;
