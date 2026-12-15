import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import Calendar from '.';

const getDays = (container: HTMLElement) =>
  container.querySelectorAll('[data-slot=calendar-day]:not([data-outside])');

describe('<Calendar />', () => {
  it('should render', () => {
    const { container, unmount } = render(
      <Calendar defaultValue={new Date(2019, 1, 1)} />
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should allow to navigate between months', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { getByText, getByLabelText, unmount } = render(
      <Calendar
        defaultValue={new Date(2019, 0, 1)}
        onMonthChange={onMonthChange}
      />
    );
    expect(getByText('January 2019')).toBeTruthy();
    await user.click(getByLabelText('Previous month'));
    expect(getByText('December 2018')).toBeTruthy();
    expect(onMonthChange).toHaveBeenLastCalledWith(new Date(2018, 11, 1));
    await user.click(getByLabelText('Next month'));
    await user.click(getByLabelText('Next month'));
    expect(getByText('February 2019')).toBeTruthy();
    unmount();
  });

  it('should have a 3 days limited calendar when min/max is set', () => {
    const { container, unmount } = render(
      <Calendar
        min={new Date('December 15, 2019')}
        defaultValue={new Date('December 16, 2019')}
        max={new Date('December 17, 2019')}
      />
    );
    const enabled = Array.from(getDays(container))
      .filter(d => !d.hasAttribute('data-disabled'))
      .map(d => d.textContent);
    expect(enabled).toEqual(['15', '16', '17']);
    expect(
      container.querySelector('[data-slot=calendar-previous]')
        .hasAttribute('disabled')
    ).toBe(true);
    expect(
      container.querySelector('[data-slot=calendar-next]')
        .hasAttribute('disabled')
    ).toBe(true);
    unmount();
  });

  it('should not let you pick a disabled date', () => {
    const onValueChange = vi.fn();
    const { getByText, unmount } = render(
      <Calendar
        min={new Date(2019, 11, 16)}
        defaultValue={new Date(2019, 11, 17)}
        onValueChange={onValueChange}
      />
    );

    const day = getByText('15');
    expect(day.getAttribute('aria-disabled')).toBe('true');
    expect(day.parentElement.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(day);
    expect(onValueChange).not.toHaveBeenCalled();
    unmount();
  });

  it('should not let you pick any date when disabled', () => {
    const onValueChange = vi.fn();
    const { container, getByText, unmount } = render(
      <Calendar
        disabled
        defaultValue={new Date(2019, 11, 17)}
        onValueChange={onValueChange}
      />
    );

    fireEvent.click(getByText('20'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(container.firstElementChild.hasAttribute('data-disabled'))
      .toBe(true);
    unmount();
  });

  it('should switch to next month when right arrow is clicked ' +
    'even if the 31st day is selected', async () => {
    const user = userEvent.setup();
    const { container, getByText, getByLabelText, unmount } = render(
      <Calendar defaultValue={new Date(2019, 0, 31)} />
    );
    expect(getByText('January 2019')).toBeTruthy();
    await user.click(getByLabelText('Next month'));
    expect(getByText('February 2019')).toBeTruthy();
    expect(getDays(container).length).toBe(28);
    unmount();
  });

  it('should switch to previous month when left arrow is clicked ' +
    'even if the 31th day is selected', async () => {
    const user = userEvent.setup();
    const { container, getByText, getByLabelText, unmount } = render(
      <Calendar defaultValue={new Date(2019, 11, 31)} />
    );
    expect(getByText('December 2019')).toBeTruthy();
    await user.click(getByLabelText('Previous month'));
    expect(getByText('November 2019')).toBeTruthy();
    expect(getDays(container).length).toBe(30);
    unmount();
  });

  it('should correctly display current month dates', () => {
    const { container, getAllByText, unmount } = render(
      <Calendar defaultValue={new Date(2019, 0, 15)} />
    );
    expect(getAllByText('31').length).toEqual(2);
    expect(getDays(container).length).toEqual(31);
    unmount();
  });

  it('should correctly display current month dates ' +
    'even if the 31th day is selected', () => {
    const { container, unmount } = render(
      <Calendar defaultValue={new Date(2019, 0, 31)} />
    );
    expect(getDays(container).length).toEqual(31);
    unmount();
  });

  it('should only render the needed weeks unless fixedWeeks is set', () => {
    const { container, rerender, unmount } = render(
      <Calendar defaultMonth={new Date(2026, 11, 1)} />
    );
    expect(container.querySelectorAll('[data-slot=calendar-week]').length)
      .toBe(5);
    expect(
      container.querySelector('[data-slot=calendar-day]').textContent
    ).toBe('30');
    rerender(<Calendar defaultMonth={new Date(2026, 11, 1)} fixedWeeks />);
    expect(container.querySelectorAll('[data-slot=calendar-week]').length)
      .toBe(6);
    unmount();
  });

  it('should allow to start weeks on sunday', () => {
    const { container, unmount } = render(
      <Calendar defaultMonth={new Date(2026, 11, 1)} weekStartsOn={0} />
    );
    expect(
      Array.from(container.querySelectorAll('[role=columnheader]'))
        .map(c => c.textContent)
    ).toEqual(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']);
    expect(
      container.querySelector('[data-slot=calendar-day]').textContent
    ).toBe('29');
    unmount();
  });

  it('should allow to customize names', () => {
    const { container, getByText, unmount } = render(
      <Calendar
        defaultMonth={new Date(2026, 11, 1)}
        monthNames={['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
          'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']}
        weekDaysNames={['L', 'M', 'M', 'J', 'V', 'S', 'D']}
      />
    );
    expect(getByText('Décembre 2026')).toBeTruthy();
    expect(container.querySelector('[role=columnheader]').textContent)
      .toBe('L');
    expect(getByText('18').getAttribute('aria-label'))
      .toBe('18 Décembre 2026');
    unmount();
  });

  it('should derive names from locale', () => {
    const { getByText, unmount } = render(
      <Calendar defaultMonth={new Date(2026, 11, 1)} locale="fr-FR" />
    );
    expect(getByText('décembre 2026')).toBeTruthy();
    unmount();
  });

  it('should select a date and mark it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByText, unmount } = render(
      <Calendar
        defaultMonth={new Date(2026, 11, 1)}
        onValueChange={onValueChange}
      />
    );
    await user.click(getByText('18'));
    expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 11, 18));
    expect(getByText('18').hasAttribute('data-selected')).toBe(true);
    expect(getByText('18').parentElement.getAttribute('aria-selected'))
      .toBe('true');
    unmount();
  });

  it('should go to the month of a selected outside day', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByText, getAllByText, unmount } = render(
      <Calendar
        defaultMonth={new Date(2026, 11, 1)}
        onValueChange={onValueChange}
      />
    );
    await user.click(getAllByText('30')[0]);
    expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 10, 30));
    expect(getByText('November 2026')).toBeTruthy();
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByText, rerender, unmount } = render(
      <Calendar
        value={new Date(2026, 11, 18)}
        onValueChange={onValueChange}
      />
    );
    await user.click(getByText('20'));
    expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 11, 20));
    expect(getByText('18').hasAttribute('data-selected')).toBe(true);
    expect(getByText('20').hasAttribute('data-selected')).toBe(false);
    rerender(
      <Calendar
        value={new Date(2026, 11, 20)}
        onValueChange={onValueChange}
      />
    );
    expect(getByText('20').hasAttribute('data-selected')).toBe(true);
    unmount();
  });

  it('should allow to control the displayed month', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { getByText, getByLabelText, rerender, unmount } = render(
      <Calendar
        month={new Date(2026, 11, 1)}
        onMonthChange={onMonthChange}
      />
    );
    await user.click(getByLabelText('Next month'));
    expect(onMonthChange).toHaveBeenCalledWith(new Date(2027, 0, 1));
    expect(getByText('December 2026')).toBeTruthy();
    rerender(
      <Calendar
        month={new Date(2027, 0, 1)}
        onMonthChange={onMonthChange}
      />
    );
    expect(getByText('January 2027')).toBeTruthy();
    unmount();
  });

  it('should have a single tabbable day', () => {
    const { container, getByText, unmount } = render(
      <Calendar defaultValue={new Date(2026, 11, 18)} />
    );
    const tabbable = container
      .querySelectorAll('[data-slot=calendar-day][tabindex="0"]');
    expect(tabbable.length).toBe(1);
    expect(tabbable[0]).toBe(getByText('18'));
    expect(container.querySelector('[role=grid]')
      .getAttribute('aria-labelledby'))
      .toBe(getByText('December 2026').id);
    unmount();
  });

  it('should focus the active day on mount with autoFocus', () => {
    const { getByText, unmount } = render(
      <Calendar autoFocus defaultValue={new Date(2026, 11, 18)} />
    );
    expect(document.activeElement).toBe(getByText('18'));
    unmount();
  });

  it('should navigate with the keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByText, unmount } = render(
      <Calendar
        autoFocus
        defaultValue={new Date(2026, 11, 18)}
        onValueChange={onValueChange}
      />
    );
    const focused = () => document.activeElement.getAttribute('aria-label');

    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe('19 December 2026');
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(focused()).toBe('17 December 2026');
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe('24 December 2026');
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(focused()).toBe('10 December 2026');
    await user.keyboard('{Home}');
    expect(focused()).toBe('7 December 2026');
    await user.keyboard('{End}');
    expect(focused()).toBe('13 December 2026');
    await user.keyboard('{PageDown}');
    expect(focused()).toBe('13 January 2027');
    expect(getByText('January 2027')).toBeTruthy();
    await user.keyboard('{PageUp}{PageUp}');
    expect(focused()).toBe('13 November 2026');
    await user.keyboard('{Shift>}{PageDown}{/Shift}');
    expect(focused()).toBe('13 November 2027');
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(focused()).toBe('30 October 2027');
    expect(getByText('October 2027')).toBeTruthy();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2027, 9, 30));
    await user.keyboard('{ArrowLeft}[Space]');
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2027, 9, 29));
    unmount();
  });
});
