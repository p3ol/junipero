import {
  type ComponentPropsWithRef,
  type RefObject,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';
import { classNames, ensureNode } from '@junipero/core';

export declare interface ChartTooltipProps
  extends ComponentPropsWithRef<'div'> {
  anchor: RefObject<SVGElement>;
  container?: string | HTMLElement | DocumentFragment;
  sideOffset?: number;
}

const ChartTooltip = ({
  ref,
  anchor,
  container = 'body',
  sideOffset = 10,
  className,
  ...rest
}: ChartTooltipProps) => {
  const innerRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => innerRef.current);

  useLayoutEffect(() => {
    const rect = anchor.current?.getBoundingClientRect();

    if (!rect || !innerRef.current) {
      return;
    }

    innerRef.current.style.left = `${rect.left + rect.width / 2}px`;
    innerRef.current.style.top = `${rect.top - sideOffset}px`;
  });

  return createPortal((
    <div
      role="tooltip"
      data-slot="chart-tooltip"
      { ...rest }
      ref={innerRef}
      className={classNames(
        'j-chart-tooltip',
        'pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full',
        'rounded-md border border-border bg-popover px-2 py-1.5',
        'text-xs text-popover-foreground shadow-popover',
        className,
      )}
    />
  ), ensureNode(container));
};

ChartTooltip.displayName = 'ChartTooltip';

export default ChartTooltip;
