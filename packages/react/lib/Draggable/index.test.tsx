import { createRef } from 'react';
import { createEvent, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import { sleep } from '../../tests/utils';
import Draggable from './index';

describe('<Draggable />', () => {
  it('should render', async () => {
    const { container, unmount } = render(
      <Draggable asChild><p>hello</p></Draggable>
    );
    const p = container.querySelector('p');

    expect(container).toMatchSnapshot();
    expect(p.getAttribute('draggable')).toBe('true');
    expect(p.dataset.slot).toBe('draggable');
    fireEvent.dragStart(p);
    expect(p.dataset.dragging).toBe('true');
    expect(p.dataset.dragged).toBeUndefined();
    await sleep(1);
    expect(p.dataset.dragging).toBeUndefined();
    expect(p.dataset.dragged).toBe('true');
    fireEvent.dragEnd(p);
    expect(p.dataset.dragging).toBeUndefined();
    expect(p.dataset.dragged).toBeUndefined();
    unmount();
  });

  it('should render a div by default and forward its ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <Draggable ref={ref} className="item">hello</Draggable>
    );

    expect(ref.current).toBe(container.querySelector('div.item'));
    expect(ref.current.getAttribute('draggable')).toBe('true');
    unmount();
  });

  it('should trigger onDragStart props when drag start', () => {
    const onBeforeDragStart = vi.fn();
    const onDragStart = vi.fn();
    const onDrag = vi.fn();
    const onDragEnd = vi.fn();
    const { container, unmount } = render(
      <Draggable
        asChild
        onBeforeDragStart={onBeforeDragStart}
        onDrag={onDrag}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <p>hello</p>
      </Draggable>
    );

    fireEvent.dragStart(container.querySelector('p'));
    expect(onBeforeDragStart).toHaveBeenCalled();
    expect(onDragStart).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ width: 0, height: 0 }),
    );
    fireEvent.drag(container.querySelector('p'));
    expect(onDrag).toHaveBeenCalled();
    fireEvent.dragEnd(container.querySelector('p'));
    expect(onDragEnd).toHaveBeenCalled();
    unmount();
  });

  it('should serialize data into the data transfer', () => {
    const setData = vi.fn();
    const { container, unmount } = render(
      <Draggable asChild data={{ name: 'foo' }}><p>hello</p></Draggable>
    );

    fireEvent.dragStart(container.querySelector('p'), {
      dataTransfer: { setData },
    });
    expect(setData).toHaveBeenCalledWith('text', '{"name":"foo"}');
    unmount();
  });

  it('should not trigger anything when disabled', () => {
    const onDragStart = vi.fn();
    const onDrag = vi.fn();
    const onDragEnd = vi.fn();
    const { container, unmount } = render(
      <Draggable
        asChild
        disabled={true}
        onDrag={onDrag}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <p>hello</p>
      </Draggable>
    );
    const p = container.querySelector('p');

    expect(p.getAttribute('draggable')).toBe('false');
    expect(p.dataset.disabled).toBe('true');
    fireEvent.dragStart(p);
    expect(onDragStart).not.toHaveBeenCalled();
    expect(p.dataset.dragging).toBeUndefined();
    fireEvent.drag(p);
    expect(onDrag).not.toHaveBeenCalled();
    fireEvent.dragEnd(p);
    expect(onDragEnd).not.toHaveBeenCalled();
    unmount();
  });

  it('should not set dragging & dragged states if event is ' +
    'prevented', async () => {
    const { container, rerender, unmount } = render(
      <Draggable asChild><p>hello</p></Draggable>
    );
    let p = container.querySelector('p');

    fireEvent(p, createEvent('dragStart', p, { defaultPrevented: true }));
    expect(p.dataset.dragging).toBeUndefined();
    await sleep(1);
    expect(p.dataset.dragged).toBeUndefined();
    fireEvent.dragEnd(p);
    expect(p.dataset.dragging).toBeUndefined();
    await sleep(1);
    expect(p.dataset.dragged).toBeUndefined();

    fireEvent.dragStart(p);
    expect(p.dataset.dragging).toBe('true');
    await sleep(1);
    expect(p.dataset.dragged).toBe('true');
    fireEvent.dragEnd(p);
    expect(p.dataset.dragging).toBeUndefined();
    await sleep(1);
    expect(p.dataset.dragged).toBeUndefined();

    fireEvent.dragStart(p);
    expect(p.dataset.dragging).toBe('true');
    await sleep(1);
    expect(p.dataset.dragged).toBe('true');
    fireEvent(p, createEvent('dragEnd', p, { defaultPrevented: true }));
    expect(p.dataset.dragging).toBeUndefined();
    await sleep(1);
    expect(p.dataset.dragged).toBe('true');
    fireEvent.dragEnd(p);

    rerender(
      <Draggable asChild onDragStart={e => e.preventDefault()}>
        <p>hello</p>
      </Draggable>
    );

    p = container.querySelector('p');
    fireEvent.dragStart(p);
    expect(p.dataset.dragging).toBeUndefined();
    await sleep(1);
    expect(p.dataset.dragged).toBeUndefined();

    rerender(
      <Draggable asChild onBeforeDragStart={e => e.preventDefault()}>
        <p>hello</p>
      </Draggable>
    );

    fireEvent.dragStart(p);
    expect(p.dataset.dragging).toBeUndefined();

    unmount();
  });
});
