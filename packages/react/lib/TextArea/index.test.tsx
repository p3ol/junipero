import { createRef } from 'react';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { blur, reset } from '../../tests/utils';
import * as Field from '../Field';
import TextArea from '.';

describe('<TextArea />', () => {
  it('should render a textarea', () => {
    const { unmount, container } = render(<TextArea rows={2} />);
    expect(container).toMatchSnapshot();
    expect(container.querySelector('textarea').getAttribute('rows'))
      .toBe('2');
    unmount();
  });

  it('should be invalid if validation fails', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <TextArea onValidate={() => false} />
    );

    const textarea = container.querySelector('textarea');
    await user.type(textarea, 'John');
    await blur(textarea);
    expect(textarea.getAttribute('aria-invalid')).toBe('true');
    expect(textarea.hasAttribute('data-invalid')).toBe(true);
    unmount();
  });

  it('should be invalid when required and empty', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(<TextArea required />);

    const textarea = container.querySelector('textarea');
    await user.type(textarea, 'a');
    expect(textarea.hasAttribute('data-invalid')).toBe(false);
    await user.clear(textarea);
    expect(textarea.hasAttribute('data-invalid')).toBe(true);
    unmount();
  });

  it('should allow multiline values', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <TextArea onValueChange={onValueChange} />
    );

    await user.type(container.querySelector('textarea'), 'foo{Enter}bar');
    expect(onValueChange).toHaveBeenLastCalledWith(
      'foo\nbar', expect.objectContaining({ valid: true, dirty: true })
    );
    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const user = userEvent.setup();
    const { unmount, container, getByText, queryByText } = render(
      <Field.Root>
        <Field.Label>Bio</Field.Label>
        <TextArea onValidate={() => false} />
        <Field.Description>Tell us about you</Field.Description>
        <Field.Message>Bio is invalid</Field.Message>
      </Field.Root>
    );

    const textarea = container.querySelector('textarea');
    expect(getByText('Bio').getAttribute('for')).toBe(textarea.id);
    expect(textarea.getAttribute('aria-describedby'))
      .toContain(getByText('Tell us about you').id);

    await user.type(textarea, 'John');
    expect(queryByText('Bio is invalid')).toBeNull();
    await blur(textarea);
    expect(getByText('Bio is invalid')).toBeTruthy();
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const { unmount, container } = render(
      <form ref={form}>
        <TextArea defaultValue="John" />
      </form>
    );
    const textarea = container.querySelector('textarea');

    await user.clear(textarea);
    await user.type(textarea, 'Jane');
    expect(textarea.value).toBe('Jane');

    await reset(form.current);
    expect(textarea.value).toBe('John');
    expect(textarea.hasAttribute('data-dirty')).toBe(false);
    unmount();
  });

  it('should not allow to change value when disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <TextArea disabled onValueChange={onValueChange} />
    );
    const textarea = container.querySelector('textarea');
    await user.type(textarea, 'Jane');

    expect(onValueChange).not.toHaveBeenCalled();
    expect(textarea.disabled).toBe(true);
    expect(textarea.hasAttribute('data-disabled')).toBe(true);
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container, rerender } = render(
      <TextArea value="foo" onValueChange={onValueChange} />
    );
    const textarea = container.querySelector('textarea');
    await user.type(textarea, 'd');
    expect(onValueChange).toHaveBeenCalledWith('food', expect.anything());
    expect(textarea.value).toBe('foo');
    rerender(<TextArea value="bar" onValueChange={onValueChange} />);
    expect(textarea.value).toBe('bar');
    unmount();
  });

  it('should forward its ref to the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { unmount } = render(<TextArea ref={ref} />);
    expect(ref.current.tagName).toBe('TEXTAREA');
    unmount();
  });
});
