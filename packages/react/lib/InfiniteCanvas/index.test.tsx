import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  type InfiniteCanvasApi,
  Root,
  Zoom,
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
    expect(screen.getByRole('group', { hidden: true })).toBeTruthy();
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
          <Zoom zoomInText="Plus" zoomOutText="Moins" />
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

  it('should render custom menu items', () => {
    const { unmount } = render(
      <Root overlay={(
        <Zoom open>
          <div role="menuitem">Custom</div>
        </Zoom>
      )}
      />
    );

    expect(screen.getByRole('menuitem', { name: 'Custom' })).toBeTruthy();
    unmount();
  });
});
