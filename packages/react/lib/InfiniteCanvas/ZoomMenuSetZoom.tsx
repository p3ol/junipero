import { classNames } from '@junipero/core';

import * as DropdownMenu from '../DropdownMenu';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasZoomMenuSetZoomProps
  extends DropdownMenu.DropdownMenuItemProps {
  transitionDuration?: number;
  zoom: number;
}

const InfiniteCanvasZoomMenuSetZoom = ({
  children,
  transitionDuration = 200,
  zoom,
  onSelect,
  className,
  ...rest
}: InfiniteCanvasZoomMenuSetZoomProps) => {
  const { setZoom } = useInfiniteCanvas();

  return (
    <DropdownMenu.Item
      data-slot="infinite-canvas-zoom-menu-set-zoom"
      { ...rest }
      className={classNames('j-infinite-canvas-zoom-menu-set-zoom', className)}
      onSelect={e => {
        onSelect?.(e);
        setZoom(zoom, transitionDuration);
      }}
    >
      { children ?? `${Math.round(zoom * 100)}%` }
    </DropdownMenu.Item>
  );
};

InfiniteCanvasZoomMenuSetZoom.displayName = 'InfiniteCanvas.ZoomMenuSetZoom';

export default InfiniteCanvasZoomMenuSetZoom;
