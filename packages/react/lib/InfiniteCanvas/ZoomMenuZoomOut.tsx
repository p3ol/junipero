import { classNames } from '@junipero/core';

import * as DropdownMenu from '../DropdownMenu';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasZoomMenuZoomOutProps
  extends DropdownMenu.DropdownMenuItemProps {
  transitionDuration?: number;
}

const InfiniteCanvasZoomMenuZoomOut = ({
  children,
  transitionDuration = 200,
  onSelect,
  className,
  ...rest
}: InfiniteCanvasZoomMenuZoomOutProps) => {
  const { zoomOut } = useInfiniteCanvas();

  return (
    <DropdownMenu.Item
      data-slot="infinite-canvas-zoom-menu-zoom-out"
      { ...rest }
      className={classNames('j-infinite-canvas-zoom-menu-zoom-out', className)}
      onSelect={e => {
        onSelect?.(e);
        zoomOut(transitionDuration);
      }}
    >
      { children ?? 'Zoom Out' }
    </DropdownMenu.Item>
  );
};

InfiniteCanvasZoomMenuZoomOut.displayName = 'InfiniteCanvas.ZoomMenuZoomOut';

export default InfiniteCanvasZoomMenuZoomOut;
