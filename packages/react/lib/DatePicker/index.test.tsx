import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { reset } from '../../tests/utils';
import * as Field from '../Field';
import DatePicker from '.';

const getTrigger = (element: HTMLElement) => element
  .querySelector<HTMLButtonElement>('[data-slot=date-picker-trigger]');

const getDays = (element: HTMLElement) =>
  element.querySelectorAll('[data-slot=calendar-day]:not([data-outside])');

describe('<DatePicker />', () => {
  it('should render', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container, baseElement, unmount } = render(
      <DatePicker
        locale="en-GB"
        defaultValue={new Date(2019, 1, 1)}
        placeholder="Date of birth"
        onOpenChange={onOpenChange}
      />
    );
    expect(container).toMatchSnapshot('default');
    expect(getTrigger(container).textContent).toBe('01/02/2019');
    await user.click(getTrigger(container));
    expect(baseElement).toMatchSnapshot('opened');
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(
      container.firstElementChild.getAttribute('data-state')
    ).toBe('open');
    unmount();
  });

  it('should display the placeholder when empty', () => {
    const { getByText, unmount } = render(
      <DatePicker placeholder="Date of birth" />
    );
    expect(getByText('Date of birth').hasAttribute('data-placeholder'))
      .toBe(true);
    unmount();
  });

  it('should not open calendar if disabled', async () => {
    const user = userEvent.setup();
    const { container, queryByRole, unmount } = render(
      <DatePicker disabled defaultValue={new Date(2019, 0, 1)} />
    );
    await user.click(getTrigger(container));
    expect(queryByRole('grid')).toBeNull();
    expect(container.firstElementChild.hasAttribute('data-disabled'))
      .toBe(true);
    expect(container.querySelector('[data-slot=date-picker-clear]'))
      .toBeNull();
    unmount();
  });

  it('should allow to navigate between months', async () => {
    const user = userEvent.setup();
    const { getByText, getByLabelText, unmount } = render(
      <DatePicker defaultOpen defaultValue={new Date(2019, 0, 1)} />
    );
    expect(getByText('January 2019')).toBeTruthy();
    await user.click(getByLabelText('Previous month'));
    expect(getByText('December 2018')).toBeTruthy();
    await user.click(getByLabelText('Next month'));
    await user.click(getByLabelText('Next month'));
    expect(getByText('February 2019')).toBeTruthy();
    unmount();
  });

  it('should have a 3 days limited datepicker when min/max is set', () => {
    const { baseElement, unmount } = render(
      <DatePicker
        defaultOpen
        min={new Date('December 15, 2019')}
        defaultValue={new Date('December 16, 2019')}
        max={new Date('December 17, 2019')}
      />
    );
    expect(
      Array.from(getDays(baseElement))
        .filter(d => !d.hasAttribute('data-disabled'))
        .map(d => d.textContent)
    ).toEqual(['15', '16', '17']);
    unmount();
  });

  it('should not let you pick a disabled date', () => {
    const onValueChange = vi.fn();
    const { getByText, unmount } = render(
      <DatePicker
        defaultOpen
        min={new Date(2019, 11, 16)}
        defaultValue={new Date(2019, 11, 17)}
        onValueChange={onValueChange}
      />
    );
    fireEvent.click(getByText('15'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(getByText('15')).toBeTruthy();
    unmount();
  });

  it('should switch to next month when right arrow is clicked', async () => {
    const user = userEvent.setup();
    const { getByText, getByLabelText, unmount } = render(
      <DatePicker defaultOpen defaultValue={new Date(2019, 0, 15)} />
    );
    expect(getByText('January 2019')).toBeTruthy();
    await user.click(getByLabelText('Next month'));
    expect(getByText('February 2019')).toBeTruthy();
    unmount();
  });

  it('should switch to previous month when left arrow is clicked', async () => {
    const user = userEvent.setup();
    const { getByText, getByLabelText, unmount } = render(
      <DatePicker defaultOpen defaultValue={new Date(2019, 11, 15)} />
    );
    expect(getByText('December 2019')).toBeTruthy();
    await user.click(getByLabelText('Previous month'));
    expect(getByText('November 2019')).toBeTruthy();
    unmount();
  });

  it('should switch to next month when right arrow is clicked ' +
    'even if the 31th day is selected', async () => {
    const user = userEvent.setup();
    const { getByText, getByLabelText, unmount } = render(
      <DatePicker defaultOpen defaultValue={new Date(2019, 0, 31)} />
    );
    await user.click(getByLabelText('Next month'));
    expect(getByText('February 2019')).toBeTruthy();
    unmount();
  });

  it('should switch to previous month when left arrow is clicked ' +
    'even if the 31th day is selected', async () => {
    const user = userEvent.setup();
    const { getByText, getByLabelText, unmount } = render(
      <DatePicker defaultOpen defaultValue={new Date(2019, 11, 31)} />
    );
    await user.click(getByLabelText('Previous month'));
    expect(getByText('November 2019')).toBeTruthy();
    unmount();
  });

  it('should correctly display current month dates', () => {
    const { baseElement, getAllByText, unmount } = render(
      <DatePicker defaultOpen defaultValue={new Date(2019, 0, 15)} />
    );
    expect(getAllByText('31').length).toEqual(2);
    expect(getDays(baseElement).length).toEqual(31);
    unmount();
  });

  it('should correctly display current month dates ' +
    'even if the 31th day is selected', () => {
    const { baseElement, unmount } = render(
      <DatePicker defaultOpen defaultValue={new Date(2019, 0, 31)} />
    );
    expect(getDays(baseElement).length).toEqual(31);
    unmount();
  });

  it('should select a date and close the popover', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, getByText, queryByRole, unmount } = render(
      <DatePicker
        locale="en-GB"
        name="start"
        defaultValue={new Date(2026, 11, 1)}
        onValueChange={onValueChange}
      />
    );
    await user.click(getTrigger(container));
    await user.click(getByText('18'));
    expect(onValueChange).toHaveBeenCalledWith(
      new Date(2026, 11, 18), { valid: true, dirty: true }
    );
    expect(queryByRole('grid')).toBeNull();
    expect(getTrigger(container).textContent).toBe('18/12/2026');
    expect(
      container.querySelector<HTMLInputElement>('input[name=start]').value
    ).toBe(new Date(2026, 11, 18).toISOString());
    unmount();
  });

  it('should be usable with the keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, queryByRole, unmount } = render(
      <DatePicker
        defaultValue={new Date(2026, 11, 18)}
        onValueChange={onValueChange}
      />
    );
    const trigger = getTrigger(container);
    await user.tab();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard('{Enter}');
    expect(queryByRole('grid')).toBeTruthy();
    expect(document.activeElement.getAttribute('aria-label'))
      .toBe('18 December 2026');
    await user.keyboard('{Escape}');
    expect(queryByRole('grid')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard('{Enter}');
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onValueChange)
      .toHaveBeenCalledWith(new Date(2026, 11, 19), expect.anything());
    expect(queryByRole('grid')).toBeNull();
    unmount();
  });

  it('should allow to pick a time', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByText, getByLabelText, unmount } = render(
      <DatePicker
        time
        defaultOpen
        defaultValue={new Date(2019, 0, 1, 8, 22, 12)}
        onValueChange={onValueChange}
      />
    );
    const input = getByLabelText('Time') as HTMLInputElement;
    expect(input.value).toBe('08:22:12');

    await user.clear(input);
    await user.type(input, '1430');
    expect(input.value).toBe('14:30');
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(
      new Date(2019, 0, 1, 14, 30, 0), expect.anything()
    );
    expect(input.value).toBe('14:30:00');

    await user.click(getByText('15'));
    expect(onValueChange).toHaveBeenLastCalledWith(
      new Date(2019, 0, 15, 14, 30, 0), expect.anything()
    );
    expect(getByText('15').hasAttribute('data-selected')).toBe(true);

    await user.clear(input);
    await user.type(input, '0900pm');
    expect(input.value).toBe('09:00:pm');
    fireEvent.blur(input);
    expect(onValueChange).toHaveBeenLastCalledWith(
      new Date(2019, 0, 15, 21, 0, 0), expect.anything()
    );
    unmount();
  });

  it('should allow to customize time parsing and formatting', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const formatValue = vi.fn((value: Date, { time }) =>
      `${value.getDate()}${time ? ` @ ${value.getHours()}h` : ''}`
    );
    const { container, getByLabelText, unmount } = render(
      <DatePicker
        time
        defaultOpen
        defaultValue={new Date(2019, 0, 1)}
        parseTime={t => [parseInt(t.replace('h', ''), 10), 0, 0]}
        formatValue={formatValue}
        onValueChange={onValueChange}
      />
    );
    const input = getByLabelText('Time') as HTMLInputElement;
    await user.clear(input);
    await user.type(input, '7h{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(
      new Date(2019, 0, 1, 7, 0, 0), expect.anything()
    );
    expect(formatValue).toHaveBeenCalledWith(
      expect.any(Date), expect.objectContaining({ time: true })
    );
    expect(getTrigger(container).textContent)
      .toBe('1 @ 7h');
    unmount();
  });

  it('should allow to clear the value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, getByLabelText, queryByLabelText, unmount } = render(
      <DatePicker
        placeholder="Pick a date"
        defaultValue={new Date(2019, 0, 1)}
        onValueChange={onValueChange}
      />
    );
    await user.click(getByLabelText('Clear'));
    expect(onValueChange).toHaveBeenCalledWith(null, expect.anything());
    expect(getTrigger(container).textContent).toBe('Pick a date');
    expect(queryByLabelText('Clear')).toBeNull();
    unmount();
  });

  it('should not be clearable if clearable is false', () => {
    const { queryByLabelText, unmount } = render(
      <DatePicker clearable={false} defaultValue={new Date(2019, 0, 1)} />
    );
    expect(queryByLabelText('Clear')).toBeNull();
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, getByText, rerender, unmount } = render(
      <DatePicker
        locale="en-GB"
        value={new Date(2026, 11, 18)}
        onValueChange={onValueChange}
      />
    );
    await user.click(getTrigger(container));
    await user.click(getByText('20'));
    expect(onValueChange)
      .toHaveBeenCalledWith(new Date(2026, 11, 20), expect.anything());
    expect(getTrigger(container).textContent).toBe('18/12/2026');
    rerender(
      <DatePicker
        locale="en-GB"
        value={new Date(2026, 11, 20)}
        onValueChange={onValueChange}
      />
    );
    expect(getTrigger(container).textContent).toBe('20/12/2026');
    unmount();
  });

  it('should allow to control the open state', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container, queryByRole, rerender, unmount } = render(
      <DatePicker open={false} onOpenChange={onOpenChange} />
    );
    await user.click(getTrigger(container));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(queryByRole('grid')).toBeNull();
    rerender(<DatePicker open onOpenChange={onOpenChange} />);
    expect(queryByRole('grid')).toBeTruthy();
    unmount();
  });

  it('should render extra content inside the popover', () => {
    const { getByText, unmount } = render(
      <DatePicker defaultOpen><button>Today</button></DatePicker>
    );
    expect(getByText('Today').closest('[data-slot=date-picker-content]'))
      .toBeTruthy();
    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const user = userEvent.setup();
    const { getByRole, getByText, queryByText, unmount } = render(
      <Field.Root required>
        <Field.Label>Campaign start</Field.Label>
        <DatePicker
          defaultValue={new Date(2019, 0, 1)}
          onValidate={v => v?.getFullYear() === 2020}
        />
        <Field.Description>When readers see it</Field.Description>
        <Field.Message>Must be in 2020</Field.Message>
      </Field.Root>
    );
    const trigger = getByRole('button', { name: /Campaign start/ });
    expect(getByText('Campaign start').getAttribute('for')).toBe(trigger.id);
    expect(trigger.getAttribute('aria-describedby'))
      .toContain(getByText('When readers see it').id);
    expect(trigger.getAttribute('aria-required')).toBe('true');

    await user.click(trigger);
    await user.click(getByText('15'));
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(queryByText('Must be in 2020')).toBeNull();
    await user.tab();
    expect(queryByText('Must be in 2020')).toBeTruthy();
    expect(queryByText('When readers see it')).toBeNull();
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const { container, getByText, unmount } = render(
      <form ref={form}>
        <DatePicker locale="en-GB" defaultValue={new Date(2019, 0, 1)} />
      </form>
    );
    await user.click(getTrigger(container));
    await user.click(getByText('15'));
    expect(getTrigger(container).textContent).toBe('15/01/2019');
    await reset(form.current);
    expect(getTrigger(container).textContent).toBe('01/01/2019');
    expect(getTrigger(container).hasAttribute('data-dirty')).toBe(false);
    unmount();
  });
});
