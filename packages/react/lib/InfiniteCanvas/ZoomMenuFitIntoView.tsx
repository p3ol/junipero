import { classNames } from '@junipero/core';

import * as DropdownMenu from '../DropdownMenu';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasZoomMenuFitIntoViewProps
  extends DropdownMenu.DropdownMenuItemProps {
  transitionDuration?: number;
}

const InfiniteCanvasZoomMenuFitIntoView = ({
  children,
  transitionDuration = 200,
  onSelect,
  className,
  ...rest
}: InfiniteCanvasZoomMenuFitIntoViewProps) => {
  const { fitIntoView } = useInfiniteCanvas();

  return (
    <DropdownMenu.Item
      data-slot="infinite-canvas-zoom-menu-fit-into-view"
      { ...rest }
      className={classNames('j-infinite-canvas-zoom-menu-fit-into-view', className)}
      onSelect={e => {
        onSelect?.(e);
        fitIntoView(transitionDuration);
      }}
    >
      { children ?? 'Fit into View' }
    </DropdownMenu.Item>
  );
};

InfiniteCanvasZoomMenuFitIntoView.displayName =
  'InfiniteCanvas.ZoomMenuFitIntoView';

export default InfiniteCanvasZoomMenuFitIntoView;
