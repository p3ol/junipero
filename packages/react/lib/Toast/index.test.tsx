import { act, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import ToastsControl, { type ToastObject } from '../ToastsControl';
import Toasts from '../Toasts';
import * as Toast from '.';

describe('<Toast />', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render', () => {
    const { baseElement, getByText, unmount } = render(
      <Toast.Provider>
        <Toast.Root>
          <Toast.Icon />
          <Toast.Title>Title</Toast.Title>
          <Toast.Description>Content</Toast.Description>
          <Toast.Action altText="Undo the change">Undo</Toast.Action>
          <Toast.Close />
        </Toast.Root>
        <Toast.Viewport />
      </Toast.Provider>
    );
    expect(getByText('Title')).toBeTruthy();
    expect(baseElement.querySelector('[data-slot=toast-viewport]'))
      .toMatchSnapshot();
    unmount();
  });

  it('should be auto dismissable', async () => {
    vi.useFakeTimers();
    const toast: ToastObject = { index: 1, content: 'Content', lifespan: 100 };
    const { queryByText, unmount } = render(
      <ToastsControl toasts={[toast]}>
        <Toasts />
      </ToastsControl>
    );
    expect(queryByText('Content')).toBeTruthy();

    await act(async () => Promise.resolve(vi.advanceTimersByTime(100)));
    await act(async () => Promise.resolve(vi.advanceTimersByTime(1)));
    expect(queryByText('Content')).toBeNull();

    unmount();
  });

  it('should be manually dismissable', () => {
    const onDismiss = vi.fn();
    const toast: ToastObject = {
      index: 1,
      content: 'Content',
      lifespan: 100,
      onDismiss,
    };
    const { getByRole, queryByText, unmount } = render(
      <ToastsControl toasts={[toast]}>
        <Toasts />
      </ToastsControl>
    );
    expect(queryByText('Content')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'Close' }));

    expect(queryByText('Content')).toBeNull();
    expect(onDismiss).toHaveBeenCalledWith(1);

    unmount();
  });

  it('should close on action click', () => {
    const onOpenChange = vi.fn();
    const onClick = vi.fn();
    const { getByRole, queryByText, unmount } = render(
      <Toast.Provider>
        <Toast.Root onOpenChange={onOpenChange}>
          <Toast.Title>Title</Toast.Title>
          <Toast.Action altText="Undo the change" onClick={onClick}>
            Undo
          </Toast.Action>
        </Toast.Root>
        <Toast.Viewport />
      </Toast.Provider>
    );
    fireEvent.click(getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(queryByText('Title')).toBeNull();
    unmount();
  });

  it('should auto dismiss after the provider duration', async () => {
    vi.useFakeTimers();
    const { queryByText, unmount } = render(
      <Toast.Provider duration={1000}>
        <Toast.Root>
          <Toast.Title>Title</Toast.Title>
        </Toast.Root>
        <Toast.Viewport />
      </Toast.Provider>
    );
    await act(async () => Promise.resolve(vi.advanceTimersByTime(999)));
    expect(queryByText('Title')).toBeTruthy();
    await act(async () => Promise.resolve(vi.advanceTimersByTime(1)));
    expect(queryByText('Title')).toBeNull();
    unmount();
  });

  it('should render the right icon for each variant', () => {
    const variants = [
      ['default', 'text-foreground'],
      ['info', 'text-info'],
      ['success', 'text-success'],
      ['warning', 'text-warning'],
      ['danger', 'text-danger'],
    ] as const;

    variants.forEach(([variant, color]) => {
      const { baseElement, unmount } = render(
        <Toast.Provider>
          <Toast.Root variant={variant}>
            <Toast.Icon />
            <Toast.Title>Title</Toast.Title>
          </Toast.Root>
          <Toast.Viewport />
        </Toast.Provider>
      );
      const toast = baseElement.querySelector('[data-slot=toast]');
      expect(toast.getAttribute('data-variant')).toBe(variant);
      const icon = toast.querySelector('[data-slot=toast-icon]');
      expect(icon.className).toContain(color);
      expect(icon.querySelector('svg')).toBeTruthy();
      unmount();
    });
  });

  it('should position the viewport', () => {
    const { baseElement, unmount } = render(
      <Toast.Provider>
        <Toast.Viewport position="top-center" />
      </Toast.Provider>
    );
    const viewport = baseElement.querySelector('[data-slot=toast-viewport]');
    expect(viewport.getAttribute('data-position')).toBe('top-center');
    expect(viewport.className).toContain('top-0');
    expect(viewport.className).toContain('flex-col-reverse');
    expect(viewport.tagName).toBe('OL');
    unmount();
  });

  it('should expose the viewport as a labelled region', () => {
    const { getByRole, unmount } = render(
      <Toast.Provider>
        <Toast.Viewport label="Notifications" />
      </Toast.Provider>
    );
    expect(getByRole('region', { name: 'Notifications' })).toBeTruthy();
    unmount();
  });
});
