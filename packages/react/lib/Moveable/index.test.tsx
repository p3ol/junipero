import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import Moveable from '.';

describe('<Moveable />', () => {
  it('should render a moveable', () => {
    const onMoveStart = vi.fn();
    const onMove = vi.fn();
    const onMoveEnd = vi.fn();
    const { container, unmount } = render(
      <Moveable
        onMoveStart={onMoveStart}
        onMove={onMove}
        onMoveEnd={onMoveEnd}
      >
        <div style={{ width: '1000px', height: '1000px' }}>Content</div>
      </Moveable>
    );
    const moveable = container.querySelector<HTMLElement>(
      '[data-slot="moveable"]'
    );

    expect(container).toMatchSnapshot();
    expect(moveable.style.transform).toBe('translate3d(0px, 0px, 0px)');
    fireEvent.mouseDown(moveable, { button: 0 });
    expect(onMoveStart).toHaveBeenCalled();
    expect(moveable.dataset.moving).toBe('true');

    fireEvent.mouseMove(moveable, { clientX: 100, clientY: 100 });
    expect(onMove).toHaveBeenCalledWith(
      expect.objectContaining({ deltaX: 100, deltaY: 100 }),
      expect.anything(),
    );
    fireEvent.mouseUp(moveable, { clientX: 100, clientY: 100 });
    expect(onMoveEnd).toHaveBeenCalledWith(
      expect.objectContaining({ moving: false, deltaX: 100, deltaY: 100 }),
      expect.anything(),
    );
    expect(moveable.dataset.moving).toBeUndefined();
    expect(moveable.style.transform).toBe('translate3d(100px, 100px, 0px)');
    unmount();
  });

  it('should merge its props into its child with asChild', () => {
    const ref = createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <Moveable asChild ref={ref} x={10} y={20} strategy="position">
        <button>Click me</button>
      </Moveable>
    );
    const button = container.querySelector('button');

    expect(ref.current).toBe(button);
    expect(button.dataset.slot).toBe('moveable');
    expect(button.style.position).toBe('relative');
    expect(button.style.left).toBe('10px');
    expect(button.style.top).toBe('20px');
    unmount();
  });

  it('should not move when disabled', () => {
    const onMouseDown = vi.fn();
    const { container, unmount } = render(
      <Moveable disabled onMouseDown={onMouseDown}>
        <div style={{ width: '1000px', height: '1000px' }}>Content</div>
      </Moveable>
    );
    const moveable = container.querySelector<HTMLElement>(
      '[data-slot="moveable"]'
    );

    expect(moveable.dataset.disabled).toBe('true');
    fireEvent.mouseDown(moveable, { button: 0 });
    expect(onMouseDown).toHaveBeenCalled();
    expect(moveable.dataset.moving).toBeUndefined();

    fireEvent.mouseMove(moveable, { clientX: 100, clientY: 100 });
    fireEvent.mouseUp(moveable, { clientX: 100, clientY: 100 });
    expect(moveable.style.transform).toBe('translate3d(0px, 0px, 0px)');
    unmount();
  });

  it('should move on a grid', () => {
    const { container, unmount } = render(
      <Moveable step={50}>
        <div style={{ width: '1000px', height: '1000px' }}>Content</div>
      </Moveable>
    );
    const moveable = container.querySelector<HTMLElement>(
      '[data-slot="moveable"]'
    );

    fireEvent.mouseDown(moveable, { button: 0 });
    expect(moveable.dataset.moving).toBe('true');

    fireEvent.mouseMove(moveable, { clientX: 80, clientY: 80 });
    fireEvent.mouseUp(moveable, { clientX: 80, clientY: 80 });
    expect(moveable.style.transform).toBe('translate3d(100px, 100px, 0px)');
    unmount();
  });

  it('should scale moves with transformScale', () => {
    const { container, unmount } = render(
      <Moveable transformScale={2}>Content</Moveable>
    );
    const moveable = container.querySelector<HTMLElement>(
      '[data-slot="moveable"]'
    );

    fireEvent.mouseDown(moveable, { button: 0 });
    fireEvent.mouseMove(moveable, { clientX: 100, clientY: 50 });
    fireEvent.mouseUp(moveable, { clientX: 100, clientY: 50 });
    expect(moveable.style.transform).toBe('translate3d(50px, 25px, 0px)');
    unmount();
  });
});
