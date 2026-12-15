import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import * as DropdownMenu from '../DropdownMenu';
import Button, { type ControlSize } from '../Button';
import IconButton from '../IconButton';
import { Maximize, ZoomIn, ZoomOut } from '../icons';
import { useInfiniteCanvas } from './context';

export declare interface InfiniteCanvasZoomProps
  extends ComponentPropsWithRef<'div'> {
  size?: ControlSize;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?(open: boolean): void;
  container?: DropdownMenu.DropdownMenuContentProps['container'];
  fitIntoViewText?: string;
  zoomInText?: string;
  zoomOutText?: string;
  zoom100Text?: string;
  zoom200Text?: string;
  zoom50Text?: string;
}

const InfiniteCanvasZoom = ({
  size = '1',
  open,
  defaultOpen,
  onOpenChange,
  container,
  fitIntoViewText = 'Fit into View',
  zoomInText = 'Zoom In',
  zoomOutText = 'Zoom Out',
  zoom100Text = '100%',
  zoom200Text = '200%',
  zoom50Text = '50%',
  className,
  children,
  ...rest
}: InfiniteCanvasZoomProps) => {
  const { zoom, fitIntoView, setZoom, zoomIn, zoomOut } = useInfiniteCanvas();
  const groups = [
    [{ label: fitIntoViewText, onSelect: () => fitIntoView(200) }],
    [
      { label: zoom200Text, onSelect: () => setZoom(2, 200) },
      { label: zoom100Text, onSelect: () => setZoom(1, 200) },
      { label: zoom50Text, onSelect: () => setZoom(0.5, 200) },
    ],
    [
      { label: zoomInText, onSelect: () => zoomIn(200) },
      { label: zoomOutText, onSelect: () => zoomOut(200) },
    ],
  ];

  return (
    <div
      role="group"
      data-slot="infinite-canvas-zoom"
      data-marquee-ignore=""
      { ...rest }
      className={classNames('inline-flex items-center gap-1', className)}
    >
      <IconButton
        variant="outline"
        size={size}
        data-slot="infinite-canvas-zoom-out"
        aria-label={zoomOutText}
        title={zoomOutText}
        onClick={() => zoomOut(200)}
      >
        <ZoomOut />
      </IconButton>
      <DropdownMenu.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <DropdownMenu.Trigger asChild>
          <Button
            variant="outline"
            size={size}
            data-slot="infinite-canvas-zoom-trigger"
            className="min-w-16 tabular-nums"
          >
            { Math.round((zoom || 1) * 100) + '%' }
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content
          data-slot="infinite-canvas-zoom-content"
          container={container}
          side="top"
          align="end"
          className="min-w-40"
        >
          { groups.map((items, i) => [
            i > 0 && <DropdownMenu.Separator key={`separator-${i}`} />,
            ...items.map(item => (
              <DropdownMenu.Item key={item.label} onSelect={item.onSelect}>
                { item.label }
              </DropdownMenu.Item>
            )),
          ]) }
          { children }
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <IconButton
        variant="outline"
        size={size}
        data-slot="infinite-canvas-zoom-in"
        aria-label={zoomInText}
        title={zoomInText}
        onClick={() => zoomIn(200)}
      >
        <ZoomIn />
      </IconButton>
      <IconButton
        variant="outline"
        size={size}
        data-slot="infinite-canvas-zoom-fit"
        aria-label={fitIntoViewText}
        title={fitIntoViewText}
        onClick={() => fitIntoView(200)}
      >
        <Maximize />
      </IconButton>
    </div>
  );
};

InfiniteCanvasZoom.displayName = 'InfiniteCanvas.Zoom';

export default InfiniteCanvasZoom;
