import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { focus, reset } from '../../tests/utils';
import * as Field from '../Field';
import Slider from '.';

const mockRect = (el: Element) => {
  el.getBoundingClientRect = () => ({
    left: 0, top: 0, right: 234, bottom: 16, width: 234, height: 16,
    x: 0, y: 0, toJSON: () => ({}),
  });
};

describe('<Slider />', () => {
  it('should render', () => {
    const { container, unmount } = render(<Slider />);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should round values to the step precision', () => {
    const { getByRole, rerender, unmount } = render(
      <Slider value={15.68} />
    );
    expect(getByRole('slider').getAttribute('aria-valuenow')).toBe('16');
    rerender(<Slider value={15.68} step={0.1} />);
    expect(getByRole('slider').getAttribute('aria-valuenow')).toBe('15.7');
    unmount();
  });

  it('should return a value rounded to the correct step & precision', () => {
    const { getByRole, rerender, unmount } = render(
      <Slider min={0} max={100} step={1} />
    );
    const valueOf = () => Number(getByRole('slider')
      .getAttribute('aria-valuenow'));

    rerender(<Slider min={0} max={100} step={1} value={15.6} />);
    expect(valueOf()).toBe(16);

    rerender(<Slider min={0} max={100} step={1} value={-5} />);
    expect(valueOf()).toBe(0);

    rerender(<Slider min={0} max={100} step={1} value={255.155435} />);
    expect(valueOf()).toBe(100);

    rerender(<Slider min={0} max={100} step={0.1} value={15.6} />);
    expect(valueOf()).toBe(15.6);

    rerender(<Slider min={0} max={100} step={0.1} value={15.68} />);
    expect(valueOf()).toBe(15.7);

    rerender(<Slider min={0} max={100} step={0.1} value={-5.546} />);
    expect(valueOf()).toBe(0);

    rerender(<Slider min={0} max={100} step={0.1} value={255.155435} />);
    expect(valueOf()).toBe(100);

    rerender(<Slider min={0} max={1000} step={10} value={156} />);
    expect(valueOf()).toBe(160);

    rerender(<Slider min={0} max={1000} step={10} value={-5.546} />);
    expect(valueOf()).toBe(0);

    rerender(<Slider min={0} max={1000} step={10} value={255.155435} />);
    expect(valueOf()).toBe(260);

    unmount();
  });

  it('should set slider as moving on pointer down', () => {
    const { container, getByRole, unmount } = render(<Slider />);
    const root = container.firstElementChild;
    const thumb = getByRole('slider');

    fireEvent.pointerDown(thumb, { button: 0 });
    expect(root.hasAttribute('data-moving')).toBe(true);

    fireEvent.pointerUp(thumb);
    expect(root.hasAttribute('data-moving')).toBe(false);

    fireEvent.pointerDown(thumb, { button: 1 });
    expect(root.hasAttribute('data-moving')).toBe(false);

    unmount();
  });

  it('should trigger onValueChange when moving the pointer', () => {
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <Slider onValueChange={onValueChange} min={0} max={100} step={1} />
    );
    const root = container.firstElementChild as HTMLElement;
    mockRect(root);
    root.hasPointerCapture = () => true;

    fireEvent.pointerDown(root, { button: 0, clientX: 10 });
    expect(onValueChange).toHaveBeenLastCalledWith(4, expect.anything());

    fireEvent.pointerMove(root, { clientX: 25 });
    expect(onValueChange)
      .toHaveBeenLastCalledWith(11, { valid: true, dirty: true });

    unmount();
  });

  it('should not trigger onValueChange when slider is disabled', () => {
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <Slider disabled onValueChange={onValueChange} />
    );
    const root = container.firstElementChild as HTMLElement;
    mockRect(root);
    root.hasPointerCapture = () => true;

    fireEvent.pointerDown(root, { button: 0, clientX: 10 });
    expect(root.hasAttribute('data-moving')).toBe(false);
    fireEvent.pointerMove(root, { clientX: 25 });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(root.hasAttribute('data-disabled')).toBe(true);
    unmount();
  });

  it('should allow to move slider using keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, unmount } = render(
      <Slider
        min={0}
        max={100}
        step={10}
        defaultValue={0}
        onValueChange={onValueChange}
      />
    );
    const thumb = getByRole('slider');
    const valueOf = () => Number(thumb.getAttribute('aria-valuenow'));

    await focus(thumb);
    await user.keyboard('{ArrowRight}');
    expect(valueOf()).toBe(10);
    await user.keyboard('{ArrowRight}');
    expect(valueOf()).toBe(20);
    await user.keyboard('{ArrowLeft}');
    expect(valueOf()).toBe(10);
    await user.keyboard('{End}');
    expect(valueOf()).toBe(100);
    await user.keyboard('{Home}');
    expect(valueOf()).toBe(0);
    await user.keyboard('{PageUp}');
    expect(valueOf()).toBe(100);
    expect(onValueChange).toHaveBeenLastCalledWith(100, expect.anything());
    unmount();
  });

  it('should keep the value between minValue and maxValue', async () => {
    const user = userEvent.setup();
    const { getByRole, unmount } = render(
      <Slider defaultValue={50} minValue={20} maxValue={80} step={10} />
    );
    const thumb = getByRole('slider');

    await focus(thumb);
    await user.keyboard('{End}');
    expect(thumb.getAttribute('aria-valuenow')).toBe('80');
    await user.keyboard('{Home}');
    expect(thumb.getAttribute('aria-valuenow')).toBe('20');
    unmount();
  });

  it('should render a range slider', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getAllByRole, unmount } = render(
      <Slider defaultValue={[20, 60]} onValueChange={onValueChange} />
    );
    const thumbs = getAllByRole('slider');
    expect(thumbs.length).toBe(2);

    await focus(thumbs[1]);
    await user.keyboard('{ArrowRight}');
    expect(onValueChange).toHaveBeenLastCalledWith([20, 61], expect.anything());
    unmount();
  });

  it('should render the value with parseTitle in a tooltip', () => {
    const { container, rerender, unmount } = render(
      <Slider defaultValue={60} parseTitle={v => `${v} %`} />
    );
    expect(container.querySelector('[data-slot=slider-tooltip]').textContent)
      .toBe('60 %');

    rerender(<Slider defaultValue={60} tooltipEnabled={false} />);
    expect(container.querySelector('[data-slot=slider-tooltip]')).toBeNull();
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, rerender, unmount } = render(
      <Slider value={30} onValueChange={onValueChange} />
    );
    const thumb = getByRole('slider');

    await focus(thumb);
    await user.keyboard('{ArrowRight}');
    expect(onValueChange).toHaveBeenCalledWith(31, expect.anything());
    expect(thumb.getAttribute('aria-valuenow')).toBe('30');

    rerender(<Slider value={50} onValueChange={onValueChange} />);
    expect(thumb.getAttribute('aria-valuenow')).toBe('50');
    unmount();
  });

  it('should allow to be used inside a Field', () => {
    const { getByRole, getByText, unmount } = render(
      <Field.Root>
        <Field.Label>Trigger threshold</Field.Label>
        <Slider />
        <Field.Description>Percentage of the article read</Field.Description>
      </Field.Root>
    );
    const thumb = getByRole('slider');
    expect(getByText('Trigger threshold').getAttribute('for')).toBe(thumb.id);
    expect(thumb.getAttribute('aria-describedby'))
      .toBe(getByText('Percentage of the article read').id);
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const onValueChange = vi.fn();
    const { container, getByRole, unmount } = render(
      <form ref={form}>
        <Slider
          name="threshold"
          defaultValue={40}
          onValueChange={onValueChange}
        />
      </form>
    );
    const thumb = getByRole('slider');

    await focus(thumb);
    await user.keyboard('{ArrowRight}');
    expect(thumb.getAttribute('aria-valuenow')).toBe('41');

    await reset(form.current);
    expect(thumb.getAttribute('aria-valuenow')).toBe('40');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-slot=slider]')
      .hasAttribute('data-dirty')).toBe(false);
    unmount();
  });

  it('should forward its ref to the root element', () => {
    const ref = createRef<HTMLSpanElement>();
    const { unmount } = render(<Slider ref={ref} />);
    expect(ref.current.getAttribute('data-slot')).toBe('slider');
    unmount();
  });
});
