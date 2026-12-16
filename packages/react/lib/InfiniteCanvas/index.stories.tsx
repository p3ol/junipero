import { useRef, useState } from 'react';
import { classNames } from '@junipero/core';
import { action } from 'storybook/actions';

import Button from '../Button';
import * as DropdownMenu from '../DropdownMenu';
import * as InfiniteCanvas from '.';

export default { title: 'react/InfiniteCanvas' };

export const Basic = () => {
  const canvasRef = useRef<InfiniteCanvas.InfiniteCanvasApi>(null);
  const [pattern, setPattern] = useState<
    InfiniteCanvas.InfiniteCanvasBackgroundPattern
  >('cross');
  const [cursorMode, setCursorMode] = useState<
    InfiniteCanvas.InfiniteCanvasCursorMode
  >('default');
  const [buttons, setButtons] = useState([]);

  return (
    <InfiniteCanvas.Root
      apiRef={canvasRef}
      background={{ pattern }}
      cursorMode={cursorMode}
      className="fixed top-0 left-0 h-screen w-screen"
      onClick={() => {
        if (cursorMode !== 'add') {
          return;
        }

        setButtons(b => [...b, canvasRef.current?.getCursorPosition()]);
      }}
      overlay={(
        <>
          <div className="absolute top-2 left-4 z-50 flex items-center gap-2">
            <Button
              variant="outline"
              size="1"
              onClick={e => {
                e.stopPropagation();
                setPattern(pattern === 'cross' ? 'dot' : 'cross');
              }}
            >
              Toggle background pattern ({ pattern })
            </Button>
            <Button
              variant="outline"
              size="1"
              onClick={e => {
                e.stopPropagation();
                setCursorMode(
                  cursorMode === 'default'
                    ? 'pan' : cursorMode === 'pan' ? 'add' : 'default',
                );
              }}
            >
              Toggle cursor mode ({ cursorMode })
            </Button>
          </div>
          <div
            className="absolute right-8 bottom-8 z-50"
            onClick={e => e.stopPropagation()}
          >
            <InfiniteCanvas.Zoom />
          </div>
        </>
      )}
    >
      <Button
        onClick={e => {
          e.stopPropagation();
          canvasRef.current?.centerOn(e.currentTarget, 500);
        }}
      >
        Click me!
      </Button>
      { buttons.map((b, i) => (
        <Button
          key={i}
          style={{ position: 'absolute', left: b.x, top: b.y }}
          onClick={e => {
            e.stopPropagation();
            canvasRef.current?.centerOn(e.currentTarget, 500);
          }}
        >
          Clicked!
        </Button>
      )) }
    </InfiniteCanvas.Root>
  );
};

export const WithSidebars = () => {
  const canvasRef = useRef<InfiniteCanvas.InfiniteCanvasApi>(null);
  const sidebarWidth = 240;
  const bottomBarHeight = 80;

  return (
    <div className="fixed top-0 left-0 h-screen w-screen">
      <InfiniteCanvas.Root
        apiRef={canvasRef}
        className="absolute inset-0 h-full w-full"
        padding={{
          left: sidebarWidth,
          right: sidebarWidth,
          bottom: bottomBarHeight,
        }}
      >
        <Button
          onClick={e => {
            e.stopPropagation();
            canvasRef.current?.centerOn(e.currentTarget, 500);
          }}
        >
          Click me!
        </Button>
      </InfiniteCanvas.Root>
      <div
        className={
          'absolute top-0 left-0 z-50 h-full border-r border-border bg-card ' +
          'p-4 text-sm'
        }
        style={{ width: sidebarWidth }}
      >
        Left sidebar
      </div>
      <div
        className={
          'absolute top-0 right-0 z-50 h-full border-l border-border bg-card ' +
          'p-4 text-sm'
        }
        style={{ width: sidebarWidth }}
      >
        Right sidebar
      </div>
      <div
        className={
          'absolute bottom-0 left-0 z-50 flex w-full items-center gap-2 ' +
          'border-t border-border bg-card px-4'
        }
        style={{ height: bottomBarHeight }}
      >
        <Button
          variant="outline"
          onClick={() => canvasRef.current?.fitIntoView(500)}
        >
          Fit into view
        </Button>
      </div>
    </div>
  );
};

export const WithInitialZoomAndOffset = () => {
  const [zoom, setZoom] = useState(2);
  const [offset, setOffset] = useState({ x: 150, y: 100 });
  const canvasRef = useRef<InfiniteCanvas.InfiniteCanvasApi>(null);

  return (
    <InfiniteCanvas.Root
      apiRef={canvasRef}
      className="fixed top-0 left-0 h-screen w-screen"
      initialZoom={2}
      initialOffsetX={150}
      initialOffsetY={100}
      onZoom={setZoom}
      onPan={(offsetX, offsetY) => setOffset({ x: offsetX, y: offsetY })}
      overlay={(
        <div className="absolute top-2 left-4 z-50 text-sm">
          zoom: { zoom }, offsetX: { offset.x }, offsetY: { offset.y }
          <br />
          Should start at zoom=2, offsetX=150, offsetY=100 without
          auto-fitting into view (as no `center` prop is passed).
        </div>
      )}
    >
      <Button
        onClick={e => {
          e.stopPropagation();
          canvasRef.current?.centerOn(e.currentTarget, 500);
        }}
      >
        Click me!
      </Button>
    </InfiniteCanvas.Root>
  );
};

const Cursor = () => {
  const { x, y } = InfiniteCanvas.useInfiniteCanvasCursor();

  return (
    <div className="absolute top-2 left-4 z-50 font-mono text-xs">
      { x }, { y }
    </div>
  );
};

export const WithCursorPosition = () => (
  <InfiniteCanvas.Root
    className="fixed top-0 left-0 h-screen w-screen"
    cursorMode="add"
    background={{ pattern: 'dot', gap: 24, size: 1.5 }}
    overlay={(
      <>
        <Cursor />
        <div className="absolute right-8 bottom-8 z-50">
          <InfiniteCanvas.Zoom size="2" />
        </div>
      </>
    )}
  >
    <div className="rounded-lg border border-border bg-card p-6 text-sm">
      Move your cursor around
    </div>
  </InfiniteCanvas.Root>
);

const cards = Array.from({ length: 12 }, (_, i) => ({
  id: `card-${i + 1}`,
  x: (i % 4) * 220,
  y: Math.floor(i / 4) * 160,
}));

export const WithMarquee = () => {
  const [selection, setSelection] = useState<string[]>([]);

  return (
    <InfiniteCanvas.Root
      className="fixed top-0 left-0 h-screen w-screen"
      overlay={(
        <>
          <div
            data-marquee-ignore=""
            className={classNames(
              'absolute top-4 left-4 z-50 rounded-md border border-border',
              'bg-popover px-3 py-2 text-sm text-muted-foreground',
            )}
          >
            { selection.length
              ? `${selection.length} selected`
              : 'Drag on an empty area to select cards' }
          </div>
          <InfiniteCanvas.Zoom className="absolute right-8 bottom-8 z-50" />
          <InfiniteCanvas.Marquee
            value={selection}
            onValueChange={setSelection}
          />
        </>
      )}
    >
      <div className="relative h-[480px] w-[860px]">
        { cards.map(card => (
          <div
            key={card.id}
            data-marquee-id={card.id}
            data-selected={selection.includes(card.id) || undefined}
            className={classNames(
              'absolute flex h-32 w-48 items-center justify-center',
              'rounded-xl border border-border bg-card text-sm',
              'data-selected:border-ring data-selected:ring-2',
              'data-selected:ring-ring/30',
            )}
            style={{ left: card.x, top: card.y }}
            onMouseDown={e => {
              e.preventDefault();
              setSelection(current => e.shiftKey
                ? current.includes(card.id)
                  ? current.filter(id => id !== card.id)
                  : [...current, card.id]
                : [card.id]);
            }}
          >
            { card.id }
          </div>
        )) }
      </div>
    </InfiniteCanvas.Root>
  );
};

export const ZoomControls = () => {
  const [dark, setDark] = useState(true);

  return (
    <InfiniteCanvas.Root
      className={classNames(
        'fixed top-0 left-0 h-screen w-screen bg-background',
        dark ? 'dark' : 'light',
      )}
      overlay={(
        <>
          <InfiniteCanvas.Zoom
            className="absolute bottom-4 left-4 z-50"
            menu={(
              <>
                <InfiniteCanvas.ZoomMenuFitIntoView />
                <DropdownMenu.Item onSelect={action('fit page width')}>
                  Fit page width
                </DropdownMenu.Item>
                <DropdownMenu.Separator />
                <InfiniteCanvas.ZoomMenuSetZoom zoom={2} />
                <InfiniteCanvas.ZoomMenuSetZoom zoom={1} />
                <InfiniteCanvas.ZoomMenuSetZoom zoom={0.5} />
                <DropdownMenu.Separator />
                <InfiniteCanvas.ZoomMenuZoomIn />
                <InfiniteCanvas.ZoomMenuZoomOut />
              </>
            )}
          >
            <Button variant="ghost" onClick={() => setDark(d => !d)}>
              { dark ? 'Dark' : 'Light' }
            </Button>
          </InfiniteCanvas.Zoom>
          <InfiniteCanvas.Controls
            size="2"
            className="absolute right-4 bottom-4 z-50"
          >
            <InfiniteCanvas.ZoomOut />
            <InfiniteCanvas.ZoomIn />
            <InfiniteCanvas.ControlsSeparator />
            <InfiniteCanvas.FitIntoView />
          </InfiniteCanvas.Controls>
        </>
      )}
    >
      <div
        className={classNames(
          'flex h-64 w-96 items-center justify-center rounded-xl border',
          'border-border bg-card text-sm text-muted-foreground',
        )}
      >
        Content
      </div>
    </InfiniteCanvas.Root>
  );
};

ZoomControls.parameters = { layout: 'fullscreen' };
