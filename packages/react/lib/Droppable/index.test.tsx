import { createRef } from 'react';
import { createEvent, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import Droppable from '.';

const dragOver = (elmt: Element, clientY: number) => {
  const event = createEvent.dragOver(elmt);
  Object.defineProperty(event, 'clientY', { value: clientY });
  fireEvent(elmt, event);
};

describe('<Droppable />', () => {
  it('should render', () => {
    const onDragEnter = vi.fn();
    const onDragOver = vi.fn();
    const onDragLeave = vi.fn();
    const { container, unmount } = render(
      <Droppable
        asChild
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        <p>hello</p>
      </Droppable>
    );
    const p = container.querySelector('p');

    expect(container).toMatchSnapshot();
    expect(p.dataset.slot).toBe('droppable');
    expect(p.dataset.over).toBeUndefined();

    fireEvent.dragEnter(p);
    expect(onDragEnter).toHaveBeenCalled();
    expect(p.dataset.over).toBe('true');
    expect(p.dataset.position).toBeUndefined();

    dragOver(p, -1);
    expect(onDragOver).toHaveBeenLastCalledWith(expect.anything(), 'before');
    expect(p.dataset.position).toBe('before');

    dragOver(p, 1);
    expect(onDragOver).toHaveBeenLastCalledWith(expect.anything(), 'after');
    expect(p.dataset.position).toBe('after');

    fireEvent.dragLeave(p);
    expect(onDragLeave).toHaveBeenCalled();
    expect(p.dataset.over).toBeUndefined();
    expect(p.dataset.position).toBeUndefined();

    unmount();
  });

  it('should render a div by default and forward its ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { container, unmount } = render(
      <Droppable ref={ref}>hello</Droppable>
    );

    expect(ref.current).toBe(container.firstChild);
    expect(ref.current.tagName).toBe('DIV');
    unmount();
  });

  it('should trigger onDrop event when drop', () => {
    const onDrop = vi.fn();
    const { container, unmount } = render(
      <Droppable asChild onDrop={onDrop}><p>hello</p></Droppable>
    );
    const p = container.querySelector('p');

    fireEvent.dragEnter(p);
    dragOver(p, 1);
    expect(p.dataset.position).toBe('after');

    fireEvent.drop(p, {
      dataTransfer: { getData: () => '{"name":"foo"}' },
    });

    expect(onDrop).toHaveBeenCalledWith(
      { name: 'foo' },
      'after',
      expect.anything(),
    );
    expect(p.dataset.over).toBeUndefined();
    expect(p.dataset.position).toBeUndefined();

    unmount();
  });

  it('should not trigger anything when disabled', () => {
    const onDrop = vi.fn();
    const onDragOver = vi.fn();
    const onDragLeave = vi.fn();
    const { container, unmount } = render(
      <Droppable
        asChild
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        disabled
      >
        <p>hello</p>
      </Droppable>
    );
    const p = container.querySelector('p');

    expect(p.dataset.disabled).toBe('true');
    fireEvent.dragEnter(p);
    dragOver(p, 1);
    expect(p.dataset.over).toBeUndefined();
    expect(p.dataset.position).toBeUndefined();

    fireEvent.drop(p, {
      dataTransfer: { getData: () => '{}' },
    });
    fireEvent.dragLeave(p);

    expect(onDrop).not.toHaveBeenCalled();
    expect(onDragOver).not.toHaveBeenCalled();
    expect(onDragLeave).not.toHaveBeenCalled();

    unmount();
  });

  it('should not trigger parent onDrop when nested is prevented', () => {
    const onDropParent = vi.fn();
    const onDropChild = vi.fn();
    const { container, unmount } = render(
      <Droppable onDrop={onDropParent}>
        <div>
          <Droppable asChild onDrop={onDropChild}>
            <p>hello</p>
          </Droppable>
        </div>
      </Droppable>
    );
    const p = container.querySelector('p');

    fireEvent.dragEnter(p);
    dragOver(p, 1);

    fireEvent.drop(p, {
      dataTransfer: { getData: () => '{}' },
    });

    expect(onDropChild).toHaveBeenCalled();
    expect(onDropParent).not.toHaveBeenCalled();

    unmount();
  });
});
