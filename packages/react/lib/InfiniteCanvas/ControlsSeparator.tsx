import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface InfiniteCanvasControlsSeparatorProps
  extends ComponentPropsWithRef<'div'> {}

const InfiniteCanvasControlsSeparator = ({
  className,
  ...rest
}: InfiniteCanvasControlsSeparatorProps) => (
  <div
    role="separator"
    aria-orientation="vertical"
    data-slot="infinite-canvas-controls-separator"
    { ...rest }
    className={classNames(
      'j-infinite-canvas-controls-separator',
      'mx-0.5 h-4 w-px shrink-0 bg-border',
      className,
    )}
  />
);

InfiniteCanvasControlsSeparator.displayName =
  'InfiniteCanvas.ControlsSeparator';

export default InfiniteCanvasControlsSeparator;
