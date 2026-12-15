import { act, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import ToastsControl, { type ToastObject, useToasts } from '../ToastsControl';
import Toasts from '.';

describe('<Toasts />', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render queued toasts in the viewport', () => {
    const toasts: ToastObject[] = [
      { index: 1, title: 'First', content: 'One', variant: 'success' },
      { index: 2, title: 'Second', content: 'Two' },
    ];
    const { baseElement, unmount } = render(
      <ToastsControl toasts={toasts}>
        <Toasts />
      </ToastsControl>
    );
    const viewport = baseElement.querySelector('[data-slot=toasts]');
    expect(viewport.getAttribute('data-position')).toBe('bottom-right');
    const items = viewport.querySelectorAll('[data-slot=toast]');
    expect(items).toHaveLength(2);
    expect(items[0].getAttribute('data-variant')).toBe('success');
    expect(items[0].querySelector('[data-slot=toast-title]').textContent)
      .toBe('First');
    expect(items[1].querySelector('[data-slot=toast-description]')
      .textContent).toBe('Two');
    expect(items[0].hasAttribute('index')).toBe(false);
    unmount();
  });

  it('should keep toasts with a lifespan of 0 forever', async () => {
    vi.useFakeTimers();
    const { queryByText, unmount } = render(
      <ToastsControl toasts={[{ content: 'Content', lifespan: 0 }]}>
        <Toasts />
      </ToastsControl>
    );
    await act(async () => Promise.resolve(vi.advanceTimersByTime(60000)));
    expect(queryByText('Content')).toBeTruthy();
    unmount();
  });

  it('should use the duration over the lifespan', async () => {
    vi.useFakeTimers();
    const { queryByText, unmount } = render(
      <ToastsControl toasts={[{ content: 'Content', duration: 200 }]}>
        <Toasts />
      </ToastsControl>
    );
    await act(async () => Promise.resolve(vi.advanceTimersByTime(199)));
    expect(queryByText('Content')).toBeTruthy();
    await act(async () => Promise.resolve(vi.advanceTimersByTime(1)));
    expect(queryByText('Content')).toBeNull();
    unmount();
  });

  it('should remove a toast from the queue once closed', () => {
    const Count = () => (
      <span data-testid="count">{ useToasts().toasts.length }</span>
    );

    const { getByRole, getByTestId, unmount } = render(
      <ToastsControl toasts={[{ index: 'a', content: 'Content' }]}>
        <Count />
        <Toasts />
      </ToastsControl>
    );
    expect(getByTestId('count').textContent).toBe('1');
    fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(getByTestId('count').textContent).toBe('0');
    unmount();
  });

  it('should render actions, custom icons and pass extra props', () => {
    const onAction = vi.fn();
    const onClick = vi.fn();
    const { baseElement, getByRole, getByTestId, unmount } = render(
      <ToastsControl
        toasts={[{
          index: 1,
          title: 'Deleted',
          variant: 'danger',
          className: 'custom',
          action: { label: 'Undo', altText: 'Undo delete', onClick: onAction },
          onClick,
        }, {
          index: 2,
          title: 'No icon',
          icon: false,
          dismissible: false,
        }]}
      >
        <Toasts icons={{ danger: <i data-testid="danger" /> }} />
      </ToastsControl>
    );
    expect(getByTestId('danger')).toBeTruthy();
    const toast = baseElement.querySelector('[data-slot=toast]');
    expect(toast.className).toContain('custom');
    fireEvent.click(toast);
    expect(onClick).toHaveBeenCalled();
    const noIcon = baseElement.querySelectorAll('[data-slot=toast]')[1];
    expect(noIcon.querySelector('[data-slot=toast-icon]')).toBeNull();
    expect(noIcon.querySelector('[data-slot=toast-close]')).toBeNull();
    fireEvent.click(getByRole('button', { name: 'Undo' }));
    expect(onAction).toHaveBeenCalled();
    expect(baseElement.querySelectorAll('[data-slot=toast]')).toHaveLength(1);
    unmount();
  });

  it('should render toasts added later', () => {
    const Comp = () => {
      const { add } = useToasts();

      return (
        <button onClick={() => add({ title: 'Added' })}>Add</button>
      );
    };

    const { getByText, unmount } = render(
      <ToastsControl>
        <Comp />
        <Toasts />
      </ToastsControl>
    );
    fireEvent.click(getByText('Add'));
    expect(getByText('Added')).toBeTruthy();
    unmount();
  });
});
