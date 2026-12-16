import type { MouseEvent } from 'react';

import IconButton, { type IconButtonProps } from '../IconButton';
import { ZoomIn } from '../icons';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasZoomInProps extends IconButtonProps {
  transitionDuration?: number;
}

const InfiniteCanvasZoomIn = ({
  'aria-label': ariaLabel = 'Zoom In',
  children,
  title,
  transitionDuration = 200,
  variant = 'ghost',
  onClick,
  ...rest
}: InfiniteCanvasZoomInProps) => {
  const { zoomIn } = useInfiniteCanvas();

  return (
    <IconButton
      data-slot="infinite-canvas-zoom-in"
      { ...rest }
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      variant={variant}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);

        if (!e.defaultPrevented) {
          zoomIn(transitionDuration);
        }
      }}
    >
      { children ?? <ZoomIn /> }
    </IconButton>
  );
};

InfiniteCanvasZoomIn.displayName = 'InfiniteCanvas.ZoomIn';

export default InfiniteCanvasZoomIn;
