import * as DropdownMenu from '../DropdownMenu';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasZoomMenuZoomInProps
  extends DropdownMenu.DropdownMenuItemProps {
  transitionDuration?: number;
}

const InfiniteCanvasZoomMenuZoomIn = ({
  children,
  transitionDuration = 200,
  onSelect,
  ...rest
}: InfiniteCanvasZoomMenuZoomInProps) => {
  const { zoomIn } = useInfiniteCanvas();

  return (
    <DropdownMenu.Item
      data-slot="infinite-canvas-zoom-menu-zoom-in"
      { ...rest }
      onSelect={e => {
        onSelect?.(e);
        zoomIn(transitionDuration);
      }}
    >
      { children ?? 'Zoom In' }
    </DropdownMenu.Item>
  );
};

InfiniteCanvasZoomMenuZoomIn.displayName = 'InfiniteCanvas.ZoomMenuZoomIn';

export default InfiniteCanvasZoomMenuZoomIn;
