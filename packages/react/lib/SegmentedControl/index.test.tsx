import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import * as SegmentedControl from '.';

const renderControl = (
  props: SegmentedControl.SegmentedControlRootProps = {}
) => render(
  <SegmentedControl.Root aria-label="Period" defaultValue="month" { ...props }>
    <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
    <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
    <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
    <SegmentedControl.Item value="year" disabled>
      Year
    </SegmentedControl.Item>
  </SegmentedControl.Root>
);

describe('<SegmentedControl />', () => {
  it('should render', () => {
    const { container, unmount } = renderControl();
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should expose radio semantics with the checked item', () => {
    const { getByRole, unmount } = renderControl();
    expect(getByRole('radiogroup', { name: 'Period' })).toBeTruthy();
    expect(getByRole('radio', { name: 'Month' }).getAttribute('data-state'))
      .toBe('checked');
    expect(getByRole('radio', { name: 'Day' }).getAttribute('aria-checked'))
      .toBe('false');
    unmount();
  });

  it('should change value on click', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, unmount } = renderControl({ onValueChange });
    await user.click(getByRole('radio', { name: 'Week' }));
    expect(onValueChange).toHaveBeenCalledWith('week');
    expect(getByRole('radio', { name: 'Week' }).getAttribute('data-state'))
      .toBe('checked');
    unmount();
  });

  it('should move focus with arrow keys, skipping disabled items, ' +
    'and select with space', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, unmount } = renderControl({ onValueChange });
    await user.click(getByRole('radio', { name: 'Month' }));
    await user.keyboard('{ArrowRight}');
    await waitFor(() => (
      expect(document.activeElement).toBe(getByRole('radio', { name: 'Day' }))
    ));
    await user.keyboard(' ');
    expect(onValueChange).toHaveBeenLastCalledWith('day');
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, rerender, unmount } = render(
      <SegmentedControl.Root value="day" onValueChange={onValueChange}>
        <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
        <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
      </SegmentedControl.Root>
    );
    await user.click(getByRole('radio', { name: 'Week' }));
    expect(onValueChange).toHaveBeenCalledWith('week');
    expect(getByRole('radio', { name: 'Day' }).getAttribute('data-state'))
      .toBe('checked');
    rerender(
      <SegmentedControl.Root value="week" onValueChange={onValueChange}>
        <SegmentedControl.Item value="day">Day</SegmentedControl.Item>
        <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
      </SegmentedControl.Root>
    );
    expect(getByRole('radio', { name: 'Week' }).getAttribute('data-state'))
      .toBe('checked');
    unmount();
  });

  it('should apply a control size', () => {
    const { getByRole, unmount } = renderControl({ size: '1' });
    expect(getByRole('radiogroup').className).toContain('control-1');
    unmount();
  });
});
