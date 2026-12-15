import { createRef, useState } from 'react';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { focus, reset } from '../../tests/utils';
import * as Field from '../Field';
import Switch from '.';

describe('<Switch />', () => {
  it('should render', () => {
    const { container, unmount } = render(<Switch />);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render with children', () => {
    const { getByRole, getByText, unmount } = render(<Switch>label</Switch>);
    expect(getByRole('switch', { name: 'label' })).toBeTruthy();
    expect(getByText('label').tagName).toBe('LABEL');
    unmount();
  });

  it('should set disabled state if switch is disabled', () => {
    const { container, getByRole, unmount } = render(
      <Switch disabled>label</Switch>
    );
    expect((getByRole('switch') as HTMLButtonElement).disabled).toBe(true);
    expect(container.firstElementChild.hasAttribute('data-disabled'))
      .toBe(true);
    unmount();
  });

  it('should handle change event', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const { getByRole, unmount } = render(
      <Switch onCheckedChange={onCheckedChange} value="my_value">
        label
      </Switch>
    );
    const toggle = getByRole('switch');
    expect(toggle.getAttribute('data-state')).toBe('unchecked');
    await user.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(
      true, { valid: true, dirty: true }
    );
    expect(toggle.getAttribute('data-state')).toBe('checked');
    expect(toggle.getAttribute('value')).toBe('my_value');
    unmount();
  });

  it('should toggle when clicking its label', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const { getByText, unmount } = render(
      <Switch onCheckedChange={onCheckedChange}>label</Switch>
    );
    await user.click(getByText('label'));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    unmount();
  });

  it('should handle change event with space and enter when focused',
    async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const { getByRole, unmount } = render(
        <Switch onCheckedChange={onCheckedChange}>label</Switch>
      );
      const toggle = getByRole('switch');

      await focus(toggle);
      await user.keyboard('{ }');
      expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything());
      expect(toggle.getAttribute('data-state')).toBe('checked');

      await user.keyboard('{Enter}');
      expect(onCheckedChange)
        .toHaveBeenLastCalledWith(false, expect.anything());
      expect(toggle.getAttribute('data-state')).toBe('unchecked');
      unmount();
    });

  it('should not handle change if switch is disabled', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const { getByRole, unmount } = render(
      <Switch onCheckedChange={onCheckedChange} disabled>label</Switch>
    );
    await user.click(getByRole('switch'));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(getByRole('switch').getAttribute('data-state')).toBe('unchecked');
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();

    const Controlled = () => {
      const [checked, setChecked] = useState(false);

      return (
        <>
          <button onClick={() => setChecked(c => !c)}>change value</button>
          <Switch checked={checked} onCheckedChange={setChecked}>
            Display more
          </Switch>
        </>
      );
    };

    const { getByRole, getByText, unmount } = render(<Controlled />);
    const toggle = getByRole('switch');
    await user.click(getByText('change value'));
    expect(toggle.getAttribute('data-state')).toBe('checked');
    await user.click(toggle);
    expect(toggle.getAttribute('data-state')).toBe('unchecked');
    unmount();
  });

  it('should be invalid when required and unchecked', async () => {
    const user = userEvent.setup();
    const { getByRole, unmount } = render(<Switch required />);
    const toggle = getByRole('switch');
    await user.click(toggle);
    expect(toggle.hasAttribute('data-invalid')).toBe(false);
    await user.click(toggle);
    expect(toggle.getAttribute('aria-invalid')).toBe('true');
    unmount();
  });

  it('should allow to be used inside a Field', () => {
    const { getByRole, getByText, unmount } = render(
      <Field.Root>
        <Field.Label>Paywall</Field.Label>
        <Switch>Paywall active</Switch>
        <Field.Description>Readers will see it</Field.Description>
      </Field.Root>
    );
    const toggle = getByRole('switch');
    expect(getByText('Paywall').getAttribute('for')).toBe(toggle.id);
    expect(toggle.getAttribute('aria-describedby'))
      .toBe(getByText('Readers will see it').id);
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const onCheckedChange = vi.fn();
    const { getByRole, unmount } = render(
      <form ref={form}>
        <Switch name="active" defaultChecked onCheckedChange={onCheckedChange} />
      </form>
    );
    const toggle = getByRole('switch');
    await user.click(toggle);
    expect(toggle.getAttribute('data-state')).toBe('unchecked');

    await reset(form.current);
    expect(toggle.getAttribute('data-state')).toBe('checked');
    expect(toggle.hasAttribute('data-dirty')).toBe(false);
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    unmount();
  });

  it('should forward its ref to the switch button', () => {
    const ref = createRef<HTMLButtonElement>();
    const { unmount } = render(<Switch ref={ref} />);
    expect(ref.current.getAttribute('role')).toBe('switch');
    unmount();
  });
});
