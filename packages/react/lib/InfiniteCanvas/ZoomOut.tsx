import type { MouseEvent } from 'react';

import IconButton, { type IconButtonProps } from '../IconButton';
import { ZoomOut } from '../icons';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasZoomOutProps extends IconButtonProps {
  transitionDuration?: number;
}

const InfiniteCanvasZoomOut = ({
  'aria-label': ariaLabel = 'Zoom Out',
  children,
  title,
  transitionDuration = 200,
  variant = 'ghost',
  onClick,
  ...rest
}: InfiniteCanvasZoomOutProps) => {
  const { zoomOut } = useInfiniteCanvas();

  return (
    <IconButton
      data-slot="infinite-canvas-zoom-out"
      { ...rest }
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      variant={variant}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);

        if (!e.defaultPrevented) {
          zoomOut(transitionDuration);
        }
      }}
    >
      { children ?? <ZoomOut /> }
    </IconButton>
  );
};

InfiniteCanvasZoomOut.displayName = 'InfiniteCanvas.ZoomOut';

export default InfiniteCanvasZoomOut;
