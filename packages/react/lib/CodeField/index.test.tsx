import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { blur, focus, reset } from '../../tests/utils';
import * as Field from '../Field';
import CodeField from '.';

const getCells = (container: HTMLElement) => Array.from(
  container.querySelectorAll<HTMLInputElement>('[data-slot=code-field-cell]')
);

describe('<CodeField />', () => {
  it('should render', () => {
    const { container, unmount } = render(<CodeField />);
    expect(container).toMatchSnapshot();
    expect(getCells(container).length).toBe(6);
    unmount();
  });

  it('should render as many cells as the given length', () => {
    const { container, unmount } = render(<CodeField length={4} />);
    expect(getCells(container).length).toBe(4);
    unmount();
  });

  it('should correctly fire onValueChange event', () => {
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <CodeField onValueChange={onValueChange} />
    );

    fireEvent.change(getCells(container)[0], { target: { value: '1' } });
    expect(onValueChange)
      .toHaveBeenCalledWith('1', expect.objectContaining({ dirty: true }));
    expect(getCells(container)[0].value).toBe('1');
    expect(container.querySelector<HTMLInputElement>('input[type=hidden]')
      .value).toBe('1');

    unmount();
  });

  it('should not fire onValueChange event if field is disabled', () => {
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <CodeField disabled onValueChange={onValueChange} />
    );

    fireEvent.change(getCells(container)[0], { target: { value: '1' } });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(getCells(container).every(c => c.disabled)).toBe(true);
    expect(container.firstElementChild.hasAttribute('data-disabled'))
      .toBe(true);
    unmount();
  });

  it('should automatically focus field when autoFocus is enabled', () => {
    const { container, unmount } = render(<CodeField autoFocus />);
    expect(document.activeElement).toBe(getCells(container)[0]);
    unmount();
  });

  it('should automatically switch field focus when changing value', () => {
    const { container, unmount } = render(<CodeField autoFocus />);
    const cells = getCells(container);
    expect(document.activeElement).toBe(cells[0]);
    fireEvent.change(cells[0], { target: { value: '1' } });
    expect(document.activeElement).toBe(cells[1]);
    unmount();
  });

  it('should allow navigating between inputs with arrow keys', () => {
    const { container, unmount } = render(<CodeField autoFocus />);
    const cells = getCells(container);

    expect(document.activeElement).toBe(cells[0]);
    fireEvent.keyDown(cells[0], { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[1]);
    fireEvent.keyDown(cells[1], { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[2]);
    fireEvent.keyDown(cells[2], { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(cells[1]);
    fireEvent.keyDown(cells[0], { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(cells[0]);

    unmount();
  });

  it('should erase chars & move selection when hitting backspace', () => {
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <CodeField defaultValue="224" onValueChange={onValueChange} />
    );
    const cells = getCells(container);
    expect(cells.map(c => c.value)).toEqual(['2', '2', '4', '', '', '']);

    fireEvent.keyDown(cells[3], { key: 'Backspace' });
    expect(cells.map(c => c.value)).toEqual(['2', '2', '', '', '', '']);
    expect(document.activeElement).toBe(cells[2]);
    expect(onValueChange).toHaveBeenCalledWith('22', expect.anything());

    unmount();
  });

  it('should keep empty cells in place', () => {
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <CodeField defaultValue="123" onValueChange={onValueChange} />
    );
    const cells = getCells(container);

    fireEvent.change(cells[1], { target: { value: '' } });
    expect(cells.map(c => c.value)).toEqual(['1', '', '3', '', '', '']);
    expect(onValueChange).toHaveBeenLastCalledWith('13', expect.anything());
    unmount();
  });

  it('should not allow to move selection if field is disabled', () => {
    (document.activeElement as HTMLElement)?.blur();
    const { container, unmount } = render(<CodeField disabled />);

    fireEvent.keyDown(getCells(container)[0], { key: 'ArrowRight' });
    expect(document.activeElement).toBe(document.body);

    unmount();
  });

  it('should set field as invalid if validation fails', () => {
    const { container, unmount } = render(
      <CodeField onValidate={val => /^[0-9]+$/g.test(val)} />
    );
    const cells = getCells(container);

    fireEvent.change(cells[0], { target: { value: '1' } });
    expect(container.firstElementChild.hasAttribute('data-invalid'))
      .toBe(false);

    fireEvent.change(cells[0], { target: { value: 'a' } });
    expect(container.firstElementChild.hasAttribute('data-invalid'))
      .toBe(true);
    expect(cells[0].getAttribute('aria-invalid')).toBe('true');

    unmount();
  });

  it('should fill all cells when pasting a full code', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onPaste = vi.fn();
    const { container, unmount } = render(
      <CodeField onValueChange={onValueChange} onPaste={onPaste} />
    );
    const cells = getCells(container);

    await user.click(cells[2]);
    await user.paste('482 193');
    expect(cells.map(c => c.value)).toEqual(['4', '8', '2', '1', '9', '3']);
    expect(onValueChange).toHaveBeenLastCalledWith('482193', expect.anything());
    expect(onPaste).toHaveBeenCalled();
    expect(document.activeElement).toBe(cells[5]);
    unmount();
  });

  it('should fill from the focused cell when pasting a partial code',
    async () => {
      const user = userEvent.setup();
      const { container, unmount } = render(<CodeField />);
      const cells = getCells(container);

      await user.click(cells[1]);
      await user.paste('42');
      expect(cells.map(c => c.value)).toEqual(['', '4', '2', '', '', '']);
      expect(document.activeElement).toBe(cells[3]);
      unmount();
    });

  it('should be typeable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <CodeField length={4} onValueChange={onValueChange} />
    );

    await user.click(getCells(container)[0]);
    await user.keyboard('1234');
    expect(onValueChange).toHaveBeenLastCalledWith('1234', expect.anything());
    unmount();
  });

  it('should render a separator', () => {
    const { container, unmount } = render(<CodeField separator />);
    const separator = container
      .querySelector('[data-slot=code-field-separator]');
    expect(separator).toBeTruthy();
    expect(separator.previousElementSibling)
      .toBe(getCells(container)[2]);
    unmount();
  });

  it('should be controllable', () => {
    const onValueChange = vi.fn();
    const { container, rerender, unmount } = render(
      <CodeField value="12" onValueChange={onValueChange} />
    );
    const cells = getCells(container);

    fireEvent.change(cells[2], { target: { value: '3' } });
    expect(onValueChange).toHaveBeenCalledWith('123', expect.anything());
    expect(cells[2].value).toBe('');

    rerender(<CodeField value="987" onValueChange={onValueChange} />);
    expect(cells.map(c => c.value)).toEqual(['9', '8', '7', '', '', '']);
    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const { container, getByText, queryByText, unmount } = render(
      <Field.Root required>
        <Field.Label>One-time code</Field.Label>
        <CodeField />
        <Field.Description>Sent by email</Field.Description>
        <Field.Message>Code is required</Field.Message>
      </Field.Root>
    );
    const cells = getCells(container);

    expect(getByText('One-time code').getAttribute('for')).toBe(cells[0].id);
    expect(cells[1].id).toBe('');
    expect(cells[0].required).toBe(true);
    expect(cells[0].getAttribute('aria-describedby'))
      .toContain(getByText('Sent by email').id);

    await focus(cells[0]);
    fireEvent.change(cells[0], { target: { value: '1' } });
    expect(document.activeElement).toBe(cells[1]);
    fireEvent.change(cells[0], { target: { value: '' } });
    expect(queryByText('Code is required')).toBeNull();
    await blur(cells[1]);
    expect(getByText('Code is required')).toBeTruthy();
    unmount();
  });

  it('should reset with its parent form', async () => {
    const form = createRef<HTMLFormElement>();
    const { container, unmount } = render(
      <form ref={form}>
        <CodeField name="code" defaultValue="12" />
      </form>
    );
    const cells = getCells(container);

    fireEvent.change(cells[2], { target: { value: '3' } });
    expect(container.querySelector<HTMLInputElement>('input[name=code]')
      .value).toBe('123');

    await reset(form.current);
    expect(cells.map(c => c.value)).toEqual(['1', '2', '', '', '', '']);
    expect(cells[0].hasAttribute('data-dirty')).toBe(false);
    unmount();
  });

  it('should forward its ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();
    const { unmount } = render(<CodeField ref={ref} />);
    expect(ref.current.getAttribute('data-slot')).toBe('code-field');
    unmount();
  });
});
