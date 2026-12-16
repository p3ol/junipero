import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import {
  type InfiniteCanvasApi,
  Controls,
  ControlsSeparator,
  FitIntoView,
  Marquee,
  Root,
  Zoom,
  ZoomIn,
  ZoomMenu,
  ZoomMenuFitIntoView,
  ZoomMenuSetZoom,
  ZoomMenuZoomIn,
  ZoomMenuZoomOut,
  ZoomOut,
  useInfiniteCanvas,
  useInfiniteCanvasCursor,
} from '.';

const mockRect = (elmt: HTMLElement) => {
  Object.defineProperty(elmt, 'getBoundingClientRect', {
    value: () => ({ left: 0, top: 0, width: 1000, height: 800 }),
  });
};

const mockBox = (
  elmt: HTMLElement,
  box: Partial<Record<
    'offsetLeft' | 'offsetTop' | 'offsetWidth' | 'offsetHeight',
    number
  >>,
) => {
  Object.entries(box).forEach(([key, value]) => {
    Object.defineProperty(elmt, key, { value });
  });
};

describe('<InfiniteCanvas.Root />', () => {
  it('should render an infinite canvas', () => {
    const { container, unmount } = render(
      <Root background={{ patternId: 'dots' }}>
        <div style={{ width: '1000px', height: '1000px' }}>Content</div>
      </Root>
    );

    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should forward its ref to the root element and render the ' +
    'overlay & background', () => {
    const ref = createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <Root
        ref={ref}
        className="h-screen"
        background={{ pattern: 'cross', patternId: 'cross' }}
        overlay={<div className="overlay">Overlay</div>}
      >
        Content
      </Root>
    );

    expect(ref.current).toBe(
      container.querySelector('[data-slot="infinite-canvas"]')
    );
    expect(ref.current.classList.contains('h-screen')).toBe(true);
    expect(ref.current.querySelector(':scope > .overlay')).toBeTruthy();
    expect(container.querySelector('#cross line')).toBeTruthy();
    expect(container.querySelector(
      '[data-slot="infinite-canvas-content"]'
    ).textContent).toBe('Content');
    unmount();
  });

  it('should not loop infinitely when onZoom/onPan are not memoized ' +
    'by the consumer', () => {
    const Wrapper = () => {
      const [, setZoom] = useState(1);
      const [, setOffset] = useState({ x: 0, y: 0 });

      return (
        <Root
          onZoom={zoom => setZoom(zoom)}
          onPan={(offsetX, offsetY) => setOffset({ x: offsetX, y: offsetY })}
        >
          <div style={{ width: '100px', height: '100px' }}>Content</div>
        </Root>
      );
    };

    expect(() => render(<Wrapper />)).not.toThrow();
  });

  it('should honor initial zoom/offset instead of auto-fitting into ' +
    'view', () => {
    const api = createRef<InfiniteCanvasApi>();
    const { unmount } = render(
      <Root
        apiRef={api}
        initialZoom={2}
        initialOffsetX={50}
        initialOffsetY={30}
      >
        <div style={{ width: '100px', height: '100px' }}>Content</div>
      </Root>
    );

    expect(api.current?.zoom).toBe(2);
    expect(api.current?.offsetX).toBe(50);
    expect(api.current?.offsetY).toBe(30);
    unmount();
  });

  it('should still auto-fit into view when center is explicitly ' +
    'enabled, even with initial zoom/offset provided', () => {
    const api = createRef<InfiniteCanvasApi>();
    const { unmount } = render(
      <Root
        apiRef={api}
        center
        initialZoom={2}
        initialOffsetX={50}
        initialOffsetY={30}
      >
        <div style={{ width: '100px', height: '100px' }}>Content</div>
      </Root>
    );

    expect(api.current?.offsetX).not.toBe(50);
    expect(api.current?.offsetY).not.toBe(30);
    unmount();
  });

  it('should center on a given element', async () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const targetRef = createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <Root ref={ref} apiRef={api} center={false}>
        <div style={{ width: '2000px', height: '2000px' }}>Content</div>
        <div ref={targetRef}>Target</div>
      </Root>
    );

    mockRect(ref.current);
    mockBox(targetRef.current, {
      offsetLeft: 1000,
      offsetTop: 500,
      offsetWidth: 100,
      offsetHeight: 50,
    });

    await act(async () => api.current?.centerOn(targetRef.current, 0));

    expect(api.current?.zoom).not.toBe(1);
    expect(api.current?.offsetX).toBeCloseTo(-792.31, 2);
    expect(api.current?.offsetY).toBeCloseTo(-246.15, 2);
    expect(container.querySelector<HTMLElement>(
      '[data-slot="infinite-canvas-content"]'
    ).style.transform).toMatch(/^translate3d\(-792\.\d+px, -246\.\d+px/);
    unmount();
  });

  it('should not crash when centering on a null element', async () => {
    const api = createRef<InfiniteCanvasApi>();
    const { unmount } = render(
      <Root apiRef={api}>
        <div style={{ width: '1000px', height: '1000px' }}>Content</div>
      </Root>
    );

    await act(async () => api.current?.centerOn(null, 0));

    expect(api.current?.zoom).toBe(1);
    unmount();
  });

  it('should not crash when content width/height is zero', async () => {
    const api = createRef<InfiniteCanvasApi>();
    const { unmount } = render(
      <Root apiRef={api}>
        <div style={{ width: '0px', height: '0px' }}>Content</div>
      </Root>
    );

    await act(async () => api.current?.fitIntoView(0));

    expect(api.current?.zoom).toBe(1);
    unmount();
  });

  it('should take absolutely positioned children into account when ' +
    'fitting into view', async () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const normalRef = createRef<HTMLDivElement>();
    const absoluteRef = createRef<HTMLDivElement>();
    const { unmount } = render(
      <Root ref={ref} apiRef={api} center={false}>
        <div ref={normalRef}>Normal</div>
        <div ref={absoluteRef} style={{ position: 'absolute' }}>
          Absolute
        </div>
      </Root>
    );

    mockRect(ref.current);
    mockBox(normalRef.current, {
      offsetLeft: 0,
      offsetTop: 0,
      offsetWidth: 100,
      offsetHeight: 50,
    });
    mockBox(absoluteRef.current, {
      offsetLeft: 2000,
      offsetTop: 1000,
      offsetWidth: 100,
      offsetHeight: 50,
    });

    await act(async () => api.current?.fitIntoView(0));

    expect(api.current?.zoom).toBeCloseTo(0.37, 2);
    unmount();
  });

  it('should account for padding (e.g. reserved sidebar space) when ' +
    'fitting into view', async () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const childRef = createRef<HTMLDivElement>();
    const { unmount } = render(
      <Root
        ref={ref}
        apiRef={api}
        center={false}
        centerMargin={0}
        padding={{ left: 200, right: 100, bottom: 200 }}
      >
        <div ref={childRef}>Content</div>
      </Root>
    );

    mockRect(ref.current);
    mockBox(childRef.current, {
      offsetLeft: 0,
      offsetTop: 0,
      offsetWidth: 100,
      offsetHeight: 50,
    });

    await act(async () => api.current?.fitIntoView(0));

    expect(api.current?.zoom).toBe(7);
    expect(api.current?.offsetX).toBe(200);
    expect(api.current?.offsetY).toBe(125);
    unmount();
  });

  it('should account for padding when centering on an element', async () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const targetRef = createRef<HTMLDivElement>();
    const { unmount } = render(
      <Root
        ref={ref}
        apiRef={api}
        center={false}
        centerMargin={0}
        padding={{ left: 200, right: 100, bottom: 200 }}
      >
        <div ref={targetRef}>Target</div>
      </Root>
    );

    mockRect(ref.current);
    mockBox(targetRef.current, {
      offsetLeft: 0,
      offsetTop: 0,
      offsetWidth: 100,
      offsetHeight: 50,
    });

    await act(async () => api.current?.centerOn(targetRef.current, 0));

    expect(api.current?.zoom).toBe(7);
    expect(api.current?.offsetX).toBe(200);
    expect(api.current?.offsetY).toBe(125);
    unmount();
  });

  it('should ignore children bounds when fitAbsolute is disabled', async () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const absoluteRef = createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <Root ref={ref} apiRef={api} center={false} fitAbsolute={false}>
        <div ref={absoluteRef} style={{ position: 'absolute' }}>
          Absolute
        </div>
      </Root>
    );

    mockRect(ref.current);
    mockBox(absoluteRef.current, { offsetLeft: 2000, offsetTop: 1000 });
    Object.defineProperties(container.querySelector(
      '[data-slot="infinite-canvas-content"]'
    ), {
      scrollWidth: { value: 100 },
      scrollHeight: { value: 50 },
    });

    await act(async () => api.current?.fitIntoView(0));

    expect(api.current?.zoom).toBeCloseTo(1.23, 2);
    unmount();
  });

  it('should not account for absolutely positioned grandchildren nested ' +
    'inside a non-absolute wrapper', async () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const wrapperRef = createRef<HTMLDivElement>();
    const nestedRef = createRef<HTMLDivElement>();
    const { unmount } = render(
      <Root ref={ref} apiRef={api} center={false}>
        <div ref={wrapperRef}>
          <div ref={nestedRef} style={{ position: 'absolute' }}>
            Nested
          </div>
        </div>
      </Root>
    );

    mockRect(ref.current);
    mockBox(wrapperRef.current, {
      offsetLeft: 0,
      offsetTop: 0,
      offsetWidth: 100,
      offsetHeight: 50,
    });
    mockBox(nestedRef.current, { offsetLeft: 2000, offsetTop: 1000 });

    await act(async () => api.current?.fitIntoView(0));

    expect(api.current?.zoom).toBeCloseTo(1.23, 2);
    unmount();
  });

  it('should pan the canvas in pan cursor mode', () => {
    vi.useFakeTimers();
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const onPan = vi.fn();
    const { container, unmount } = render(
      <Root
        ref={ref}
        apiRef={api}
        center={false}
        cursorMode="pan"
        onPan={onPan}
      >
        Content
      </Root>
    );
    const content = container.querySelector(
      '[data-slot="infinite-canvas-content"]'
    );

    expect(ref.current.dataset.cursorMode).toBe('pan');
    expect(ref.current.classList.contains('cursor-grab')).toBe(true);
    expect(content.classList.contains('pointer-events-none')).toBe(true);

    fireEvent.mouseDown(ref.current, { clientX: 10, clientY: 10 });
    expect(ref.current.dataset.panning).toBe('true');
    expect(ref.current.classList.contains('cursor-grabbing')).toBe(true);

    fireEvent.mouseMove(window, { clientX: 60, clientY: 30 });
    expect(api.current.offsetX).toBe(50);
    expect(api.current.offsetY).toBe(20);

    fireEvent.mouseUp(window);
    expect(ref.current.dataset.panning).toBeUndefined();
    expect(onPan).toHaveBeenLastCalledWith(50, 20);
    unmount();
    vi.useRealTimers();
  });

  it('should zoom around the pointer with ctrl + wheel and pan with the ' +
    'wheel', () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const { unmount } = render(
      <Root ref={ref} apiRef={api} center={false}>Content</Root>
    );

    mockRect(ref.current);
    fireEvent.wheel(ref.current, { deltaX: 10, deltaY: 20 });
    expect(api.current.offsetX).toBe(-10);
    expect(api.current.offsetY).toBe(-20);
    expect(api.current.zoom).toBe(1);

    fireEvent.wheel(ref.current, {
      deltaY: -100,
      ctrlKey: true,
      clientX: 0,
      clientY: 0,
    });
    expect(api.current.zoom).toBeCloseTo(Math.E, 5);
    unmount();
  });

  it('should expose its state & api through useInfiniteCanvas', async () => {
    const ref = createRef<HTMLDivElement>();
    let canvas: ReturnType<typeof useInfiniteCanvas>;

    const Consumer = () => {
      const cursor = useInfiniteCanvasCursor();

      canvas = useInfiniteCanvas();

      return (
        <span className="cursor">{ cursor.x },{ cursor.y }</span>
      );
    };

    const { container, unmount } = render(
      <Root ref={ref} center={false} cursorMode="add">
        <Consumer />
      </Root>
    );

    mockRect(ref.current);
    expect(canvas.zoom).toBe(1);
    await act(async () => canvas.setZoom(2, 0));
    expect(canvas.zoom).toBe(2);
    await act(async () => canvas.panTo(0, 0, 0));
    expect(canvas.offsetX).toBe(500);
    expect(canvas.offsetY).toBe(400);

    act(() => {
      fireEvent.mouseMove(window, { clientX: 700, clientY: 600 });
    });
    expect(container.querySelector('.cursor').textContent).toBe('100,100');
    unmount();
  });
});

describe('<InfiniteCanvas.Zoom />', () => {
  it('should render an infinite canvas zoom', () => {
    const { baseElement, unmount } = render(
      <Root overlay={<Zoom defaultOpen />}>
        <div style={{ width: '1000px', height: '1000px' }}>Content</div>
      </Root>
    );

    expect(baseElement).toMatchSnapshot();
    expect(screen.getByRole('toolbar', { hidden: true })).toBeTruthy();
    expect(screen.getAllByRole('menuitem').map(i => i.textContent)).toEqual([
      'Fit into View', '200%', '100%', '50%', 'Zoom In', 'Zoom Out',
    ]);
    unmount();
  });

  it('should change the canvas zoom from its menu & buttons', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const { unmount } = render(
      <Root
        ref={ref}
        apiRef={api}
        center={false}
        overlay={(
          <Controls>
            <ZoomOut aria-label="Moins" />
            <ZoomMenu />
            <ZoomIn aria-label="Plus" />
            <FitIntoView />
          </Controls>
        )}
      >
        Content
      </Root>
    );

    mockRect(ref.current);

    const trigger = screen.getByRole('button', { name: '100%' });
    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: '200%' }));
    expect(api.current.zoom).toBe(2);
    expect(trigger.textContent).toBe('200%');
    expect(screen.queryByRole('menu')).toBeFalsy();

    await user.click(screen.getByRole('button', { name: 'Moins' }));
    expect(api.current.zoom).toBeCloseTo(2 / 1.2, 5);

    await user.click(screen.getByRole('button', { name: 'Plus' }));
    expect(api.current.zoom).toBeCloseTo(2, 5);

    await user.click(screen.getByRole('button', { name: 'Fit into View' }));
    expect(api.current.zoom).toBe(1);
    unmount();
  });

  it('should render custom menu items and toolbar children', () => {
    const { unmount } = render(
      <Root overlay={(
        <Zoom
          open
          menu={(
            <>
              <ZoomMenuFitIntoView>Ajuster</ZoomMenuFitIntoView>
              <ZoomMenuSetZoom zoom={0.25} />
              <ZoomMenuZoomIn>Zoomer</ZoomMenuZoomIn>
              <ZoomMenuZoomOut>Dézoomer</ZoomMenuZoomOut>
              <div role="menuitem">Fit page width</div>
            </>
          )}
        >
          <button>Dark mode</button>
        </Zoom>
      )}
      />
    );

    expect(screen.getAllByRole('menuitem').map(i => i.textContent)).toEqual([
      'Ajuster', '25%', 'Zoomer', 'Dézoomer', 'Fit page width',
    ]);
    const toolbar = screen.getByRole('toolbar', { hidden: true });
    expect(toolbar.querySelector('[role="separator"]')).toBeTruthy();
    expect(toolbar.lastElementChild.textContent).toBe('Dark mode');
    unmount();
  });

  it('should not render a separator without children', () => {
    const { unmount } = render(<Root overlay={<Zoom />} />);

    expect(screen.getByRole('toolbar').querySelector('[role="separator"]'))
      .toBeNull();
    unmount();
  });

  it('should change the zoom from custom menu items', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const onSelect = vi.fn();
    const { unmount } = render(
      <Root
        ref={ref}
        apiRef={api}
        center={false}
        overlay={(
          <Controls>
            <ZoomMenu>
              <ZoomMenuSetZoom zoom={3} onSelect={onSelect}>
                Triple
              </ZoomMenuSetZoom>
            </ZoomMenu>
          </Controls>
        )}
      >
        Content
      </Root>
    );

    mockRect(ref.current);

    await user.click(screen.getByRole('button', { name: '100%' }));
    await user.click(screen.getByRole('menuitem', { name: 'Triple' }));
    expect(onSelect).toHaveBeenCalled();
    expect(api.current.zoom).toBe(3);
    unmount();
  });

  it('should compose controls from parts', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const api = createRef<InfiniteCanvasApi>();
    const onClick = vi.fn();
    const { unmount } = render(
      <Root
        ref={ref}
        apiRef={api}
        center={false}
        overlay={(
          <Controls size="2">
            <ZoomIn aria-label="Plus" transitionDuration={0} />
            <ControlsSeparator />
            <FitIntoView onClick={e => {
              onClick();
              e.preventDefault();
            }}
            />
          </Controls>
        )}
      >
        Content
      </Root>
    );

    mockRect(ref.current);

    const toolbar = screen.getByRole('toolbar');
    expect(toolbar.className).toContain('control-2');
    expect(toolbar.getAttribute('data-marquee-ignore')).toBe('');

    await user.click(screen.getByRole('button', { name: 'Plus' }));
    expect(api.current.zoom).toBeCloseTo(1.2, 5);

    await user.click(screen.getByRole('button', { name: 'Fit into View' }));
    expect(onClick).toHaveBeenCalled();
    expect(api.current.zoom).toBeCloseTo(1.2, 5);
    unmount();
  });

  it('should not start panning when clicking the controls', () => {
    const { unmount } = render(
      <Root data-testid="canvas" cursorMode="pan" overlay={<Zoom />} />
    );

    fireEvent.mouseDown(screen.getByRole('button', { name: 'Zoom In' }));
    expect(screen.getByTestId('canvas').getAttribute('data-panning'))
      .toBeNull();
    unmount();
  });
});

describe('<InfiniteCanvas.Marquee />', () => {
  const layout: Record<string, [number, number, number, number]> = {
    a: [10, 10, 60, 60],
    b: [100, 10, 150, 60],
    c: [10, 100, 60, 150],
  };

  const item = (id: string) => (element: HTMLDivElement | null) => {
    if (!element) {
      return;
    }

    const [left, top, right, bottom] = layout[id];
    element.getBoundingClientRect = () => ({
      left, top, right, bottom, x: left, y: top,
      width: right - left, height: bottom - top,
    }) as DOMRect;
    Object.defineProperty(element, 'offsetParent', {
      configurable: true,
      get: () => element.parentElement,
    });
  };

  const Canvas = ({
    initial = [],
    cursorMode,
    ...props
  }: Partial<Parameters<typeof Marquee>[0]> & {
    initial?: string[];
    cursorMode?: 'default' | 'pan';
  }) => {
    const [value, setValue] = useState<string[]>(initial);

    return (
      <Root
        data-testid="canvas"
        initialZoom={1}
        initialOffsetX={0}
        initialOffsetY={0}
        cursorMode={cursorMode}
        overlay={(
          <>
            <button data-marquee-ignore="">Toolbar</button>
            <Marquee
              value={value}
              onValueChange={ids => {
                setValue(ids);
                props.onValueChange?.(ids);
              }}
              { ...props }
            />
          </>
        )}
      >
        <span data-testid="value">{ value.join(',') }</span>
        { Object.keys(layout).map(id => (
          <div key={id} ref={item(id)} data-marquee-id={id}>{ id }</div>
        )) }
      </Root>
    );
  };

  const drag = (from: [number, number], to: [number, number], init = {}) => {
    fireEvent.mouseDown(screen.getByTestId('canvas'), {
      button: 0, clientX: from[0], clientY: from[1], ...init,
    });
    fireEvent.mouseMove(window, { clientX: to[0], clientY: to[1] });
  };

  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);

      return 1;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should draw a box and select the items it touches', () => {
    const onMarqueeStart = vi.fn();
    const onMarqueeEnd = vi.fn();
    const { container, unmount } = render(
      <Canvas onMarqueeStart={onMarqueeStart} onMarqueeEnd={onMarqueeEnd} />
    );

    drag([0, 0], [120, 40]);

    const box = container
      .querySelector<HTMLElement>('[data-slot="infinite-canvas-marquee"]');
    expect(box.style.left).toBe('0px');
    expect(box.style.width).toBe('120px');
    expect(box.style.height).toBe('40px');
    expect(screen.getByTestId('value').textContent).toBe('a,b');
    expect(onMarqueeStart).toHaveBeenCalledTimes(1);

    fireEvent.mouseUp(window);
    expect(container.querySelector('[data-slot="infinite-canvas-marquee"]'))
      .toBeNull();
    expect(onMarqueeEnd).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('value').textContent).toBe('a,b');
    unmount();
  });

  it('should apply the last move when released before the next frame', () => {
    vi.stubGlobal('requestAnimationFrame', () => 1);
    const { unmount } = render(<Canvas />);

    drag([0, 0], [120, 40]);
    expect(screen.getByTestId('value').textContent).toBe('');
    fireEvent.mouseUp(window);
    expect(screen.getByTestId('value').textContent).toBe('a,b');
    unmount();
  });

  it('should clear the selection on a simple click on an empty area', () => {
    const { container, unmount } = render(<Canvas initial={['a']} />);

    drag([200, 200], [202, 201]);
    expect(container.querySelector('[data-slot="infinite-canvas-marquee"]'))
      .toBeNull();
    fireEvent.mouseUp(window);
    expect(screen.getByTestId('value').textContent).toBe('');
    unmount();
  });

  it('should add to the current selection with shift, meta or ctrl', () => {
    const { unmount } = render(<Canvas initial={['c']} />);

    drag([0, 0], [70, 40], { shiftKey: true });
    expect(screen.getByTestId('value').textContent).toBe('c,a');
    fireEvent.mouseUp(window);
    unmount();
  });

  it('should not start on an item or an ignored element', () => {
    const onValueChange = vi.fn();
    const { unmount } = render(<Canvas onValueChange={onValueChange} />);

    fireEvent.mouseDown(screen.getByText('a'), { button: 0 });
    fireEvent.mouseMove(window, { clientX: 200, clientY: 200 });
    fireEvent.mouseUp(window);
    fireEvent.mouseDown(screen.getByText('Toolbar'), { button: 0 });
    fireEvent.mouseMove(window, { clientX: 200, clientY: 200 });
    fireEvent.mouseUp(window);

    expect(onValueChange).not.toHaveBeenCalled();
    unmount();
  });

  it('should restore the initial selection on escape', () => {
    const { container, unmount } = render(<Canvas initial={['c']} />);

    drag([0, 0], [120, 40]);
    expect(screen.getByTestId('value').textContent).toBe('a,b');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByTestId('value').textContent).toBe('c');
    expect(container.querySelector('[data-slot="infinite-canvas-marquee"]'))
      .toBeNull();
    unmount();
  });

  it('should filter the selection', () => {
    const { unmount } = render(
      <Canvas filter={ids => ids.filter(id => id !== 'b')} />
    );

    drag([0, 0], [120, 40]);
    expect(screen.getByTestId('value').textContent).toBe('a');
    fireEvent.mouseUp(window);
    unmount();
  });

  it('should keep the box anchored to the canvas when it moves', () => {
    const apiRef = createRef<InfiniteCanvasApi>();
    const Panned = () => (
      <Root
        data-testid="canvas"
        apiRef={apiRef}
        initialZoom={1}
        initialOffsetX={0}
        initialOffsetY={0}
        overlay={<Marquee />}
      />
    );
    const { container, unmount } = render(<Panned />);

    drag([10, 10], [100, 100]);
    act(() => { apiRef.current.panTo(50, 0); });
    fireEvent.mouseMove(window, { clientX: 100, clientY: 100 });

    const box = container
      .querySelector<HTMLElement>('[data-slot="infinite-canvas-marquee"]');
    expect(box.style.left).not.toBe('10px');
    fireEvent.mouseUp(window);
    unmount();
  });

  it('should not start when disabled or panning', () => {
    const onValueChange = vi.fn();
    const { unmount, rerender } = render(
      <Canvas disabled onValueChange={onValueChange} />
    );

    drag([0, 0], [120, 40]);
    fireEvent.mouseUp(window);
    rerender(<Canvas cursorMode="pan" onValueChange={onValueChange} />);
    drag([0, 0], [120, 40]);
    fireEvent.mouseUp(window);

    expect(onValueChange).not.toHaveBeenCalled();
    unmount();
  });
});
