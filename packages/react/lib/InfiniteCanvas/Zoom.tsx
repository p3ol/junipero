import type { ReactNode } from 'react';

import Controls, { type InfiniteCanvasControlsProps } from './Controls';
import ControlsSeparator from './ControlsSeparator';
import FitIntoView from './FitIntoView';
import ZoomIn from './ZoomIn';
import ZoomMenu, { type InfiniteCanvasZoomMenuProps } from './ZoomMenu';
import ZoomOut from './ZoomOut';

export declare interface InfiniteCanvasZoomProps
  extends InfiniteCanvasControlsProps, Pick<
    InfiniteCanvasZoomMenuProps,
    'container' | 'defaultOpen' | 'open' | 'onOpenChange'
  > {
  menu?: ReactNode;
  transitionDuration?: number;
}

const InfiniteCanvasZoom = ({
  children,
  container,
  defaultOpen,
  menu,
  open,
  transitionDuration = 200,
  onOpenChange,
  ...rest
}: InfiniteCanvasZoomProps) => (
  <Controls data-slot="infinite-canvas-zoom" { ...rest }>
    <ZoomOut transitionDuration={transitionDuration} />
    <ZoomMenu
      container={container}
      defaultOpen={defaultOpen}
      open={open}
      transitionDuration={transitionDuration}
      onOpenChange={onOpenChange}
    >
      { menu }
    </ZoomMenu>
    <ZoomIn transitionDuration={transitionDuration} />
    <FitIntoView transitionDuration={transitionDuration} />
    { children && (
      <>
        <ControlsSeparator />
        { children }
      </>
    ) }
  </Controls>
);

InfiniteCanvasZoom.displayName = 'InfiniteCanvas.Zoom';

export default InfiniteCanvasZoom;
