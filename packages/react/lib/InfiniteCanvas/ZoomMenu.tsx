import type { ReactNode } from 'react';
import { classNames } from '@junipero/core';

import * as DropdownMenu from '../DropdownMenu';
import Button, { type ButtonProps } from '../Button';
import { useInfiniteCanvas } from './context';
import ZoomMenuFitIntoView from './ZoomMenuFitIntoView';
import ZoomMenuSetZoom from './ZoomMenuSetZoom';
import ZoomMenuZoomIn from './ZoomMenuZoomIn';
import ZoomMenuZoomOut from './ZoomMenuZoomOut';

export declare interface InfiniteCanvasZoomMenuProps
  extends Omit<ButtonProps, 'children'> {
  children?: ReactNode;
  container?: DropdownMenu.DropdownMenuContentProps['container'];
  defaultOpen?: boolean;
  open?: boolean;
  transitionDuration?: number;
  onOpenChange?(open: boolean): void;
}

const InfiniteCanvasZoomMenu = ({
  children,
  className,
  container,
  defaultOpen,
  open,
  transitionDuration = 200,
  variant = 'ghost',
  onOpenChange,
  ...rest
}: InfiniteCanvasZoomMenuProps) => {
  const { zoom } = useInfiniteCanvas();

  return (
    <DropdownMenu.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <DropdownMenu.Trigger asChild>
        <Button
          data-slot="infinite-canvas-zoom-menu-trigger"
          { ...rest }
          variant={variant}
          className={classNames(
            'j-infinite-canvas-zoom-menu-trigger',
            'min-w-14 tabular-nums',
            className,
          )}
        >
          { Math.round((zoom || 1) * 100) + '%' }
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        data-slot="infinite-canvas-zoom-menu-content"
        container={container}
        side="top"
        align="center"
        className="j-infinite-canvas-zoom-menu-content min-w-40"
      >
        { children ?? (
          <>
            <ZoomMenuFitIntoView transitionDuration={transitionDuration} />
            <DropdownMenu.Separator />
            { [2, 1, 0.5].map(value => (
              <ZoomMenuSetZoom
                key={value}
                zoom={value}
                transitionDuration={transitionDuration}
              />
            )) }
            <DropdownMenu.Separator />
            <ZoomMenuZoomIn transitionDuration={transitionDuration} />
            <ZoomMenuZoomOut transitionDuration={transitionDuration} />
          </>
        ) }
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
};

InfiniteCanvasZoomMenu.displayName = 'InfiniteCanvas.ZoomMenu';

export default InfiniteCanvasZoomMenu;
