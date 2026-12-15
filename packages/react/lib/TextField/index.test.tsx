import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { blur, reset } from '../../tests/utils';
import { Search } from '../icons';
import * as Field from '../Field';
import * as TextField from '.';

describe('<TextField.Root />', () => {
  it('should render', () => {
    const { unmount, container } = render(
      <TextField.Root placeholder="Name" />
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should be invalid if validation fails', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <TextField.Root placeholder="Name" onValidate={() => false} />
    );

    const input = container.querySelector('input');
    await user.type(input, 'John');
    await blur(input);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(container.firstElementChild.hasAttribute('data-invalid'))
      .toBe(true);
    expect(container).toMatchSnapshot();

    unmount();
  });

  it('should return number if type is number', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, container } = render(
      <TextField.Root type="number" min={1} onValueChange={onValueChange} />
    );

    const input = container.querySelector('input');
    await user.type(input, '3');
    await blur(input);

    expect(onValueChange).toHaveBeenCalledWith(
      3, expect.objectContaining({ valid: true, dirty: true })
    );

    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const user = userEvent.setup();
    const { unmount, container, getByText, queryByText } = render(
      <Field.Root>
        <Field.Label>Name</Field.Label>
        <TextField.Root placeholder="Name" onValidate={() => false} />
        <Field.Description>Enter your name</Field.Description>
        <Field.Message>Name is invalid</Field.Message>
      </Field.Root>
    );

    const input = container.querySelector('input');
    expect(getByText('Name').getAttribute('for')).toBe(input.id);
    expect(input.getAttribute('aria-describedby'))
      .toContain(getByText('Enter your name').id);

    await user.type(input, 'John');
    expect(queryByText('Name is invalid')).toBeNull();
    await blur(input);

    expect(getByText('Name is invalid')).toBeTruthy();
    expect(queryByText('Enter your name')).toBeNull();
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <form ref={form}>
        <TextField.Root defaultValue="John" onValueChange={onValueChange} />
      </form>
    );
    const input = container.querySelector('input');

    await user.clear(input);
    await user.type(input, 'Jane');
    await blur(input);

    expect(input.value).toBe('Jane');
    expect(onValueChange)
      .toHaveBeenLastCalledWith('Jane', expect.objectContaining({}));

    await reset(form.current);
    expect(input.value).toBe('John');
    expect(input.hasAttribute('data-dirty')).toBe(false);

    unmount();
  });

  it('should not allow to change value when disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <TextField.Root onValueChange={onValueChange} disabled />
    );
    const input = container.querySelector('input');
    await user.type(input, 'Jane');
    await blur(input);

    expect(onValueChange).not.toHaveBeenCalled();
    expect(container).toMatchSnapshot();

    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container, rerender } = render(
      <TextField.Root value="foo" onValueChange={onValueChange} />
    );
    const input = container.querySelector('input');
    await user.type(input, 'd');
    expect(onValueChange).toHaveBeenCalledWith('food', expect.anything());
    expect(input.value).toBe('foo');
    rerender(<TextField.Root value="bar" onValueChange={onValueChange} />);
    expect(input.value).toBe('bar');
    unmount();
  });

  it('should blur on scroll', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(<TextField.Root type="number" />);

    const input = container.querySelector('input');
    await user.click(input);
    expect(document.activeElement).toBe(input);
    fireEvent.wheel(input, { deltaY: 30 });
    expect(document.activeElement).not.toBe(input);
    unmount();
  });

  it('should do the given action on scroll if onWheel is set', async () => {
    const user = userEvent.setup();
    const customWheel = vi.fn();
    const { unmount, container } = render(
      <TextField.Root type="number" onWheel={customWheel} />
    );

    const input = container.querySelector('input');
    await user.click(input);
    fireEvent.wheel(input, { deltaY: 30 });
    expect(customWheel).toHaveBeenCalled();
    expect(document.activeElement).toBe(input);
    unmount();
  });

  it('should render slots and focus the input when clicking them', () => {
    const { unmount, container, getByTestId } = render(
      <TextField.Root>
        <TextField.Slot data-testid="slot"><Search /></TextField.Slot>
      </TextField.Root>
    );
    fireEvent.pointerDown(getByTestId('slot'));
    expect(document.activeElement).toBe(container.querySelector('input'));
    expect(getByTestId('slot').getAttribute('data-side')).toBe('left');
    unmount();
  });

  it('should forward its ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    const { unmount } = render(<TextField.Root ref={ref} />);
    expect(ref.current.tagName).toBe('INPUT');
    unmount();
  });

  it('should scale its text with the control size', () => {
    const { container, unmount } = render(<TextField.Root size="4" />);
    const root = container.firstElementChild;
    expect(root.className).toContain('control-4');
    expect(root.className)
      .toContain('text-(length:--control-font-size)');
    expect(root.className).not.toContain('text-sm');
    unmount();
  });
});
