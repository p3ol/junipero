import { createRef } from 'react';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { blur, focus, reset } from '../../tests/utils';
import * as Field from '../Field';
import * as RadioGroup from '.';

const getChecked = (container: HTMLElement) => Array.from(
  container.querySelectorAll('[role=radio]')
).map(r => r.getAttribute('aria-checked') === 'true');

describe('<RadioGroup.Root />', () => {
  it('should render', () => {
    const { unmount, getByRole } = render(<RadioGroup.Root />);
    expect(getByRole('radiogroup')).toBeTruthy();
    unmount();
  });

  it('should render as many options as provided', () => {
    const { unmount, container, getAllByRole } = render(
      <RadioGroup.Root options={[1, 2, 3, 5]} />
    );
    expect(getAllByRole('radio').length).toBe(4);
    expect(getAllByRole('radio', { name: '5' })).toBeTruthy();
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should check if provided value is in options', () => {
    const { unmount, container } = render(
      <RadioGroup.Root options={[1, 2]} value={1} />
    );
    expect(getChecked(container)).toEqual([true, false]);
    unmount();
  });

  it('should toggle check if a radio is clicked', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, container, getAllByRole } = render(
      <RadioGroup.Root
        options={[1, 2]}
        defaultValue={1}
        onValueChange={onValueChange}
      />
    );
    expect(getChecked(container)).toEqual([true, false]);

    await user.click(getAllByRole('radio')[1]);
    expect(onValueChange)
      .toHaveBeenCalledWith(2, { valid: true, dirty: true });
    expect(getChecked(container)).toEqual([false, true]);
    unmount();
  });

  it('should select an option when clicking its label', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, getByText } = render(
      <RadioGroup.Root
        options={[{ title: 'Peach', value: 'peach' }]}
        onValueChange={onValueChange}
      />
    );

    await user.click(getByText('Peach'));
    expect(onValueChange).toHaveBeenCalledWith('peach', expect.anything());
    unmount();
  });

  it('should trigger onValueChange when user hit enter and radio is focused',
    async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      const { unmount, container, getAllByRole } = render(
        <RadioGroup.Root
          options={[1, 2]}
          defaultValue={1}
          onValueChange={onValueChange}
        />
      );

      await focus(getAllByRole('radio')[1]);
      await user.keyboard('{Enter}');
      expect(onValueChange)
        .toHaveBeenCalledWith(2, { valid: true, dirty: true });
      expect(getChecked(container)).toEqual([false, true]);
      unmount();
    });

  it('should trigger onValueChange when user hit space and radio is focused',
    async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      const { unmount, container, getAllByRole } = render(
        <RadioGroup.Root
          options={[1, 2]}
          defaultValue={1}
          onValueChange={onValueChange}
        />
      );

      await focus(getAllByRole('radio')[1]);
      await user.keyboard('{ }');
      expect(onValueChange)
        .toHaveBeenCalledWith(2, { valid: true, dirty: true });
      expect(getChecked(container)).toEqual([false, true]);
      unmount();
    });

  it('should not trigger onValueChange if a radio is clicked but the group ' +
  'is disabled', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { unmount, container, getAllByRole } = render(
      <RadioGroup.Root
        options={[1, 2]}
        defaultValue={1}
        disabled
        onValueChange={onValueChange}
      />
    );

    await user.click(getAllByRole('radio')[1]);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(getChecked(container)).toEqual([true, false]);
    const wrappers = container
      .querySelectorAll('[data-slot=radio-group-item-wrapper]');
    expect(wrappers[1].hasAttribute('data-disabled')).toBe(true);
    unmount();
  });

  it('should not trigger onValueChange if just this option is disabled',
    async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      const { unmount, container, getAllByRole } = render(
        <RadioGroup.Root
          options={[{ value: 'peach' }, { value: 'Orange', disabled: true }]}
          defaultValue="peach"
          onValueChange={onValueChange}
        />
      );

      await user.click(getAllByRole('radio')[1]);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(getChecked(container)).toEqual([true, false]);
      unmount();
    });

  it('should render boxed items with the boxed variant', () => {
    const { unmount, getByRole, container } = render(
      <RadioGroup.Root variant="boxed" options={[1, 2]} value={1} />
    );
    expect(getByRole('radiogroup').getAttribute('data-variant'))
      .toBe('boxed');
    expect(container.querySelector('[data-slot=radio-group-item-wrapper]')
      .className).toContain('border-border');
    unmount();
  });

  it('should set error state if onValidate function fails', async () => {
    const user = userEvent.setup();
    const onValidate = vi.fn().mockImplementation(
      (val, { dirty }) => val !== 'orange' || !dirty
    );
    const { unmount, getByRole, getAllByRole } = render(
      <RadioGroup.Root
        options={[{ value: 'peach' }, { value: 'orange' }]}
        defaultValue="peach"
        onValidate={onValidate}
      />
    );

    await user.click(getAllByRole('radio')[1]);
    expect(onValidate)
      .toHaveBeenCalledWith('orange', { dirty: true, required: false });
    expect(getByRole('radiogroup').getAttribute('aria-invalid')).toBe('true');

    await user.click(getAllByRole('radio')[0]);
    expect(getByRole('radiogroup').hasAttribute('aria-invalid')).toBe(false);
    unmount();
  });

  it('should use custom onValidate function if provided', async () => {
    const onValidate = vi.fn().mockImplementation(() => true);
    const user = userEvent.setup();
    const options = [{
      value: 'peach',
      title: 'Delicious peach',
      description: 'this is a delicious peach',
    }];

    const { unmount, getByRole } = render(
      <RadioGroup.Root onValidate={onValidate} options={options} />
    );

    await user.click(getByRole('radio'));
    expect(onValidate)
      .toHaveBeenCalledWith('peach', { dirty: true, required: false });
    unmount();
  });

  it('should use given parse title, description and value if functions are ' +
  'provided', () => {
    const options = [{
      cutomValue: 'peach',
      customTitle: 'Delicious peach',
      customDescription: 'this is a delicious peach',
    }];
    const parseTitle = vi.fn().mockImplementation(o => o.customTitle);
    const parseValue = vi.fn().mockImplementation(o => o.cutomValue ?? o);
    const parseDescription = vi.fn()
      .mockImplementation(o => o.customDescription);
    const { unmount, getByRole, getByText } = render(
      <RadioGroup.Root
        parseTitle={parseTitle}
        parseValue={parseValue}
        parseDescription={parseDescription}
        options={options}
        value="peach"
      />
    );

    expect(parseTitle).toHaveBeenCalledWith(options[0]);
    expect(parseValue).toHaveBeenCalledWith(options[0]);
    expect(parseDescription).toHaveBeenCalledWith(options[0]);

    const radio = getByRole('radio', { name: 'Delicious peach' });
    expect(radio.getAttribute('aria-checked')).toBe('true');
    expect(radio.getAttribute('aria-describedby'))
      .toBe(getByText('this is a delicious peach').id);
    unmount();
  });

  it('should not display description if parseDescription return empty ' +
  'string', () => {
    const options = [{ value: 'peach', title: 'Peach' }];
    const parseDescription = vi.fn().mockImplementation(() => '');
    const { unmount, container } = render(
      <RadioGroup.Root
        parseDescription={parseDescription}
        options={options}
        value="peach"
      />
    );
    expect(parseDescription).toHaveBeenCalledWith(options[0]);
    expect(container
      .querySelector('[data-slot=radio-group-item-description]')).toBeNull();
    unmount();
  });

  it('should change value if value prop change accross the time', () => {
    const options = [
      { title: 'Peach', value: 'peach' },
      { title: 'Orange', value: 'orange' },
      { title: 'Banana', value: 'banana' },
    ];
    const { container, unmount, rerender } = render(
      <RadioGroup.Root value="peach" options={options} />
    );

    expect(getChecked(container)).toEqual([true, false, false]);
    rerender(<RadioGroup.Root value="orange" options={options} />);
    expect(getChecked(container)).toEqual([false, true, false]);
    unmount();
  });

  it('should change options if options props change accross the time', () => {
    const { getAllByRole, unmount, rerender } = render(
      <RadioGroup.Root
        options={[
          { title: 'Peach', value: 'peach' },
          { title: 'Orange', value: 'orange' },
          { title: 'Banana', value: 'banana' },
        ]}
      />
    );

    expect(getAllByRole('radio').length).toBe(3);
    rerender(
      <RadioGroup.Root
        options={[
          { title: 'Facebook', value: 'facebook' },
          { title: 'Microsoft', value: 'microsoft' },
          { title: 'Apple', value: 'apple' },
          { title: 'Google', value: 'google' },
        ]}
      />
    );
    expect(getAllByRole('radio').length).toBe(4);
    expect(getAllByRole('radio', { name: 'Google' })).toBeTruthy();
    unmount();
  });

  it('should navigate and toggle with keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container, getAllByRole } = render(
      <RadioGroup.Root options={[1, 2, 3]} onValueChange={onValueChange} />
    );

    await focus(getAllByRole('radio')[0]);
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');
    expect(onValueChange)
      .toHaveBeenCalledWith(2, { valid: true, dirty: true });
    expect(getChecked(container)).toEqual([false, true, false]);
    unmount();
  });

  it('should keep non-string values', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const plan = { id: 1, name: 'Premium' };
    const { unmount, getAllByRole } = render(
      <RadioGroup.Root
        options={[true, false, plan]}
        parseValue={o => o}
        parseTitle={o => typeof o === 'object' ? 'Premium' : String(o)}
        onValueChange={onValueChange}
      />
    );

    await user.click(getAllByRole('radio')[1]);
    expect(onValueChange).toHaveBeenLastCalledWith(false, expect.anything());
    await user.click(getAllByRole('radio')[2]);
    expect(onValueChange.mock.lastCall[0]).toBe(plan);
    unmount();
  });

  it('should allow to use items as children', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, getByRole } = render(
      <RadioGroup.Root defaultValue="monthly" onValueChange={onValueChange}>
        <RadioGroup.Item value="monthly">Monthly</RadioGroup.Item>
        <RadioGroup.Item value="yearly" description="Save 20%">
          Yearly
        </RadioGroup.Item>
      </RadioGroup.Root>
    );

    expect(getByRole('radio', { name: 'Monthly' })
      .getAttribute('aria-checked')).toBe('true');
    await user.click(getByRole('radio', { name: 'Yearly' }));
    expect(onValueChange).toHaveBeenCalledWith('yearly', expect.anything());
    unmount();
  });

  it('should be required inside a required Field', () => {
    const { unmount, getByRole } = render(
      <Field.Root required>
        <RadioGroup.Root options={['monthly', 'yearly']} />
      </Field.Root>
    );

    expect(getByRole('radiogroup').getAttribute('aria-required'))
      .toBe('true');
    unmount();
  });

  it('should force the invalid state', () => {
    const { unmount, getByRole } = render(
      <RadioGroup.Root options={['monthly', 'yearly']} invalid />
    );

    expect(getByRole('radiogroup').getAttribute('aria-invalid')).toBe('true');
    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const user = userEvent.setup();
    const { unmount, getByRole, getByText, queryByText } = render(
      <Field.Root>
        <Field.Label>Period</Field.Label>
        <RadioGroup.Root
          options={['monthly', 'yearly']}
          onValidate={v => v !== 'yearly'}
        />
        <Field.Description>Billing period</Field.Description>
        <Field.Message>Yearly is not available</Field.Message>
      </Field.Root>
    );
    const group = getByRole('radiogroup');

    expect(getByText('Period').getAttribute('for')).toBe(group.id);
    expect(group.getAttribute('aria-describedby'))
      .toBe(getByText('Billing period').id);

    await user.click(getByRole('radio', { name: 'yearly' }));
    expect(queryByText('Yearly is not available')).toBeNull();
    await blur(getByRole('radio', { name: 'yearly' }));
    expect(queryByText('Yearly is not available')).toBeTruthy();
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const onValueChange = vi.fn();
    const { unmount, container, getAllByRole } = render(
      <form ref={form}>
        <RadioGroup.Root
          name="period"
          options={['monthly', 'yearly']}
          defaultValue="monthly"
          onValueChange={onValueChange}
        />
      </form>
    );

    await user.click(getAllByRole('radio')[1]);
    expect(getChecked(container)).toEqual([false, true]);

    await reset(form.current);
    expect(getChecked(container)).toEqual([true, false]);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[role=radiogroup]')
      .hasAttribute('data-dirty')).toBe(false);
    unmount();
  });
});

describe('<RadioGroup.Root /> inside a Field', () => {
  it('should be labelled by the field label', () => {
    const { getByRole, getByText, unmount } = render(
      <Field.Root>
        <Field.Label>Billing period</Field.Label>
        <RadioGroup.Root defaultValue="monthly">
          <RadioGroup.Item value="monthly">Monthly</RadioGroup.Item>
          <RadioGroup.Item value="yearly">Yearly</RadioGroup.Item>
        </RadioGroup.Root>
      </Field.Root>
    );
    expect(getByRole('radiogroup').getAttribute('aria-labelledby'))
      .toBe(getByText('Billing period').id);
    unmount();
  });
});
