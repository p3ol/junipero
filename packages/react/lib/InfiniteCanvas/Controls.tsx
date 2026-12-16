import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { classNames } from '@junipero/core';

import { type ControlSize, getControlSizeClassName } from '../Button';

export declare interface InfiniteCanvasControlsProps
  extends ComponentPropsWithRef<'div'> {
  size?: ControlSize;
}

const InfiniteCanvasControls = ({
  className,
  size = '1',
  onMouseDown,
  ...rest
}: InfiniteCanvasControlsProps) => (
  <div
    role="toolbar"
    data-slot="infinite-canvas-controls"
    data-marquee-ignore=""
    { ...rest }
    className={classNames(
      'j-infinite-canvas-controls',
      'inline-flex items-center gap-0.5 rounded-lg border border-border',
      'bg-popover p-0.5 text-popover-foreground shadow-popover',
      getControlSizeClassName(size),
      className,
    )}
    onMouseDown={(e: MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      onMouseDown?.(e);
    }}
  />
);

InfiniteCanvasControls.displayName = 'InfiniteCanvas.Controls';

export default InfiniteCanvasControls;
