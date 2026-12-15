import { createRef, useState } from 'react';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { blur, focus, reset } from '../../tests/utils';
import * as Field from '../Field';
import Checkbox from '.';

describe('<Checkbox />', () => {
  it('should render', () => {
    const { unmount, container } = render(<Checkbox />);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should add value if provided', () => {
    const { unmount, getByRole } = render(<Checkbox value="value" />);
    expect(getByRole('checkbox').getAttribute('value')).toBe('value');
    unmount();
  });

  it('should set checked if provided', () => {
    const { unmount, getByRole } = render(<Checkbox checked />);
    const checkbox = getByRole('checkbox');
    expect(checkbox.getAttribute('aria-checked')).toBe('true');
    expect(checkbox.getAttribute('data-state')).toBe('checked');
    expect(checkbox.querySelector('[data-slot=checkbox-indicator]'))
      .toBeTruthy();
    unmount();
  });

  it('should toggle check if checkbox is clicked', async () => {
    const user = userEvent.setup();
    const { unmount, getByRole } = render(<Checkbox />);
    const checkbox = getByRole('checkbox');

    await user.click(checkbox);
    expect(checkbox.getAttribute('data-state')).toBe('checked');

    await user.click(checkbox);
    expect(checkbox.getAttribute('data-state')).toBe('unchecked');
    unmount();
  });

  it('should trigger onCheckedChange event when user click on checkbox',
    async () => {
      const onCheckedChange = vi.fn();
      const user = userEvent.setup();
      const { unmount, getByRole } = render(
        <Checkbox onCheckedChange={onCheckedChange} />
      );
      await user.click(getByRole('checkbox'));
      expect(onCheckedChange).toHaveBeenCalledWith(
        true, { valid: true, dirty: true }
      );
      unmount();
    });

  it('should toggle when clicking its label', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, getByText, getByRole } = render(
      <Checkbox onCheckedChange={onCheckedChange}>Check this</Checkbox>
    );
    await user.click(getByText('Check this'));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    expect(getByRole('checkbox', { name: 'Check this' })).toBeTruthy();
    unmount();
  });

  it('should not trigger event and change state if user click but ' +
  'checkbox is disabled', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, container, getByRole } = render(
      <Checkbox onCheckedChange={onCheckedChange} disabled>Label</Checkbox>
    );
    const checkbox = getByRole('checkbox');
    await user.click(checkbox);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(checkbox.getAttribute('data-state')).toBe('unchecked');
    expect(container.firstElementChild.hasAttribute('data-disabled'))
      .toBe(true);
    unmount();
  });

  it('should trigger onCheckedChange when user hit enter ' +
  'and checkbox is focused', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, getByRole } = render(
      <Checkbox onCheckedChange={onCheckedChange} />
    );

    await focus(getByRole('checkbox'));
    await user.keyboard('{Enter}');
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    unmount();
  });

  it('should trigger onCheckedChange when user hit space ' +
  'and checkbox is focused', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, getByRole } = render(
      <Checkbox onCheckedChange={onCheckedChange} />
    );

    await focus(getByRole('checkbox'));
    await user.keyboard('{ }');
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    unmount();
  });

  it('should set focused state on focus', async () => {
    const user = userEvent.setup();
    const { unmount, getByRole, queryByText } = render(
      <Field.Root required>
        <Checkbox>Accept</Checkbox>
        <Field.Message>Required</Field.Message>
      </Field.Root>
    );
    const checkbox = getByRole('checkbox');

    await user.click(checkbox);
    await user.click(checkbox);
    expect(document.activeElement).toBe(checkbox);
    expect(queryByText('Required')).toBeNull();
    await blur(checkbox);
    expect(queryByText('Required')).toBeTruthy();
    unmount();
  });

  it('should set invalid state if checkbox is invalid and required',
    async () => {
      const user = userEvent.setup();
      const { unmount, getByRole } = render(<Checkbox required />);
      const checkbox = getByRole('checkbox');

      await user.click(checkbox);
      expect(checkbox.hasAttribute('data-invalid')).toBe(false);
      await user.click(checkbox);
      expect(checkbox.hasAttribute('data-invalid')).toBe(true);
      expect(checkbox.getAttribute('aria-invalid')).toBe('true');
      unmount();
    });

  it('should set invalid state following custom onValidate function ' +
  'if provided', async () => {
    const user = userEvent.setup();
    const onValidate = vi.fn().mockImplementation(
      (val, { dirty }) => !val && dirty
    );
    const { unmount, getByRole } = render(
      <Checkbox onValidate={onValidate} required />
    );
    const checkbox = getByRole('checkbox');

    await user.click(checkbox);
    expect(checkbox.hasAttribute('data-invalid')).toBe(true);
    expect(onValidate).toHaveBeenCalledWith(
      true, { dirty: true, required: true }
    );

    await user.click(checkbox);
    expect(checkbox.hasAttribute('data-invalid')).toBe(false);
    unmount();
  });

  it('should allow to render a controlled checkbox', async () => {
    const user = userEvent.setup();
    const handler = vi.fn();

    const ControlledField = () => {
      const [checked, setChecked] = useState(false);

      return (
        <>
          <button onClick={() => setChecked(c => !c)}>Toggle</button>
          <Checkbox
            checked={checked}
            value="test"
            onCheckedChange={c => {
              setChecked(c === true);
              handler(c);
            }}
          >
            Check this
          </Checkbox>
        </>
      );
    };

    const { unmount, getByRole, getByText } = render(<ControlledField />);
    const checkbox = getByRole('checkbox');
    expect(checkbox.getAttribute('data-state')).toBe('unchecked');

    await user.click(getByText('Toggle'));
    expect(checkbox.getAttribute('data-state')).toBe('checked');
    expect(handler).not.toHaveBeenCalled();

    await user.click(checkbox);
    expect(handler).toHaveBeenCalledWith(false);
    expect(checkbox.getAttribute('data-state')).toBe('unchecked');
    unmount();
  });

  it('should allow to use indeterminate state', async () => {
    const user = userEvent.setup();
    const { unmount, getByRole } = render(
      <Checkbox defaultChecked="indeterminate" />
    );
    const checkbox = getByRole('checkbox');

    expect(checkbox.getAttribute('aria-checked')).toBe('mixed');
    expect(checkbox.getAttribute('data-state')).toBe('indeterminate');

    await user.click(checkbox);
    expect(checkbox.getAttribute('data-state')).toBe('checked');
    unmount();
  });

  it('should render a description linked to the checkbox', () => {
    const { unmount, getByRole, getByText } = render(
      <Checkbox description="Every Monday at 9am">Weekly summary</Checkbox>
    );
    expect(getByRole('checkbox').getAttribute('aria-describedby'))
      .toBe(getByText('Every Monday at 9am').id);
    unmount();
  });

  it('should allow to be used inside a Field', () => {
    const { unmount, getByRole, getByText } = render(
      <Field.Root>
        <Field.Label>CGU</Field.Label>
        <Checkbox>I have read and accept the CGU</Checkbox>
        <Field.Description>You can see our CGU here</Field.Description>
      </Field.Root>
    );
    const checkbox = getByRole('checkbox');
    expect(getByText('CGU').getAttribute('for')).toBe(checkbox.id);
    expect(checkbox.getAttribute('aria-describedby'))
      .toBe(getByText('You can see our CGU here').id);
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const onCheckedChange = vi.fn();
    const { unmount, getByRole } = render(
      <form ref={form}>
        <Checkbox name="agree" onCheckedChange={onCheckedChange} />
      </form>
    );
    const checkbox = getByRole('checkbox');

    await user.click(checkbox);
    expect(checkbox.getAttribute('data-state')).toBe('checked');

    await reset(form.current);
    expect(checkbox.getAttribute('data-state')).toBe('unchecked');
    expect(checkbox.hasAttribute('data-dirty')).toBe(false);
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    unmount();
  });

  it('should forward its ref to the checkbox button', () => {
    const ref = createRef<HTMLButtonElement>();
    const { unmount } = render(<Checkbox ref={ref} />);
    expect(ref.current.getAttribute('role')).toBe('checkbox');
    unmount();
  });
});
