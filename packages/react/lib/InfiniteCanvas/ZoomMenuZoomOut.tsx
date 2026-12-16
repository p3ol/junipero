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
  ...rest
}: InfiniteCanvasZoomMenuZoomOutProps) => {
  const { zoomOut } = useInfiniteCanvas();

  return (
    <DropdownMenu.Item
      data-slot="infinite-canvas-zoom-menu-zoom-out"
      { ...rest }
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
