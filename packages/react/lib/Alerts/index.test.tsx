import { act, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import AlertsControl, { type AlertObject, useAlerts } from '../AlertsControl';
import Alerts from '.';

describe('<Alerts />', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render queued alerts', () => {
    const alerts: AlertObject[] = [
      { id: 1, title: 'First', content: 'One', type: 'success' },
      { id: 2, title: 'Second', content: 'Two', variant: 'danger' },
    ];
    const { getByRole, getAllByRole, unmount } = render(
      <AlertsControl alerts={alerts}>
        <Alerts />
      </AlertsControl>
    );
    expect(getByRole('status').getAttribute('data-variant')).toBe('success');
    expect(getByRole('alert').getAttribute('data-variant')).toBe('danger');
    expect(getAllByRole('button', { name: 'Close' })).toHaveLength(2);
    unmount();
  });

  it('should dismiss an alert when clicking its close button', () => {
    const onDismiss = vi.fn();
    const { getByRole, queryByText, unmount } = render(
      <AlertsControl alerts={[{ id: 'a', title: 'Title', onDismiss }]}>
        <Alerts />
      </AlertsControl>
    );
    fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(queryByText('Title')).toBeNull();
    expect(onDismiss).toHaveBeenCalledWith('a');
    unmount();
  });

  it('should use the duration as lifespan', async () => {
    vi.useFakeTimers();
    const { queryByText, unmount } = render(
      <AlertsControl alerts={[{ title: 'Title', duration: 200 }]}>
        <Alerts />
      </AlertsControl>
    );
    await act(async () => Promise.resolve(vi.advanceTimersByTime(199)));
    expect(queryByText('Title')).toBeTruthy();
    await act(async () => Promise.resolve(vi.advanceTimersByTime(1)));
    expect(queryByText('Title')).toBeNull();
    unmount();
  });

  it('should use custom icons by variant', () => {
    const { getByTestId, container, unmount } = render(
      <AlertsControl
        alerts={[
          { id: 1, title: 'Success', type: 'success' },
          { id: 2, title: 'Default' },
          { id: 3, title: 'Own', icon: <i data-testid="own" /> },
          { id: 4, title: 'None', icon: false },
        ]}
      >
        <Alerts
          icons={{
            success: <i data-testid="success" />,
            default: <i data-testid="default" />,
          }}
        />
      </AlertsControl>
    );
    expect(getByTestId('success')).toBeTruthy();
    expect(getByTestId('default')).toBeTruthy();
    expect(getByTestId('own')).toBeTruthy();
    expect(container.querySelectorAll('[data-slot=alert-icon]'))
      .toHaveLength(3);
    unmount();
  });

  it('should hide the close button for non dismissible alerts', () => {
    const { queryByRole, unmount } = render(
      <AlertsControl alerts={[{ title: 'Title', dismissible: false }]}>
        <Alerts />
      </AlertsControl>
    );
    expect(queryByRole('button')).toBeNull();
    unmount();
  });

  it('should render alerts added later', async () => {
    const Comp = () => {
      const { add } = useAlerts();

      return (
        <button onClick={() => add({ title: 'Added', content: 'Content' })}>
          Add
        </button>
      );
    };

    const { getByText, unmount } = render(
      <AlertsControl>
        <Comp />
        <Alerts />
      </AlertsControl>
    );
    fireEvent.click(getByText('Add'));
    expect(getByText('Added')).toBeTruthy();
    unmount();
  });
});
