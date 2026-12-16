import type { MouseEvent } from 'react';
import { classNames } from '@junipero/core';

import IconButton, { type IconButtonProps } from '../IconButton';
import { Maximize } from '../icons';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasFitIntoViewProps
  extends IconButtonProps {
  transitionDuration?: number;
}

const InfiniteCanvasFitIntoView = ({
  'aria-label': ariaLabel = 'Fit into View',
  children,
  title,
  transitionDuration = 200,
  variant = 'ghost',
  onClick,
  className,
  ...rest
}: InfiniteCanvasFitIntoViewProps) => {
  const { fitIntoView } = useInfiniteCanvas();

  return (
    <IconButton
      data-slot="infinite-canvas-fit-into-view"
      { ...rest }
      className={classNames('j-infinite-canvas-fit-into-view', className)}
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      variant={variant}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);

        if (!e.defaultPrevented) {
          fitIntoView(transitionDuration);
        }
      }}
    >
      { children ?? <Maximize /> }
    </IconButton>
  );
};

InfiniteCanvasFitIntoView.displayName = 'InfiniteCanvas.FitIntoView';

export default InfiniteCanvasFitIntoView;
