import { act, fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';

import AlertsControl from '../AlertsControl';
import Alerts from '../Alerts';
import * as Alert from '.';

describe('<Alert />', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render', () => {
    const { container, getByRole, unmount } = render(
      <Alert.Root>
        <Alert.Icon />
        <Alert.Title>Title</Alert.Title>
        <Alert.Description>Content</Alert.Description>
        <Alert.Close />
      </Alert.Root>
    );
    expect(container).toMatchSnapshot();
    expect(getByRole('status').textContent).toBe('TitleContent');
    unmount();
  });

  it('should be auto dismissable', async () => {
    vi.useFakeTimers();
    const alert = { id: 1, title: 'Title', content: 'Content', lifespan: 100 };
    const { container, queryByText, unmount } = render(
      <AlertsControl alerts={[alert]}>
        <Alerts />
      </AlertsControl>
    );
    expect(container).toMatchSnapshot();
    expect(queryByText('Title')).toBeTruthy();

    await act(async () => Promise.resolve(vi.advanceTimersByTime(100)));
    await act(async () => Promise.resolve(vi.advanceTimersByTime(1)));
    expect(queryByText('Title')).toBeNull();
    expect(container.querySelector('[data-slot=alerts]').children)
      .toHaveLength(0);

    unmount();
  });

  it('should auto dismiss a standalone alert after its lifespan', async () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    const onOpenChange = vi.fn();
    const { queryByRole, unmount } = render(
      <Alert.Root
        index="a"
        lifespan={500}
        onDismiss={onDismiss}
        onOpenChange={onOpenChange}
      >
        <Alert.Title>Title</Alert.Title>
      </Alert.Root>
    );
    await act(async () => Promise.resolve(vi.advanceTimersByTime(499)));
    expect(queryByRole('status')).toBeTruthy();
    await act(async () => Promise.resolve(vi.advanceTimersByTime(1)));
    expect(queryByRole('status')).toBeNull();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onDismiss).toHaveBeenCalledWith('a');
    unmount();
  });

  it('should close when clicking the close button', () => {
    const onDismiss = vi.fn();
    const onOpenChange = vi.fn();
    const { getByRole, queryByRole, unmount } = render(
      <Alert.Root index={2} onDismiss={onDismiss} onOpenChange={onOpenChange}>
        <Alert.Title>Title</Alert.Title>
        <Alert.Close />
      </Alert.Root>
    );
    fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(queryByRole('status')).toBeNull();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onDismiss).toHaveBeenCalledWith(2);
    unmount();
  });

  it('should not close when the close click is prevented', () => {
    const { getByRole, unmount } = render(
      <Alert.Root>
        <Alert.Title>Title</Alert.Title>
        <Alert.Close onClick={e => e.preventDefault()} />
      </Alert.Root>
    );
    fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(getByRole('status')).toBeTruthy();
    unmount();
  });

  it('should be controllable', () => {
    const onOpenChange = vi.fn();
    const { getByRole, queryByRole, rerender, unmount } = render(
      <Alert.Root open onOpenChange={onOpenChange}>
        <Alert.Title>Title</Alert.Title>
        <Alert.Close />
      </Alert.Root>
    );
    fireEvent.click(getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(getByRole('status')).toBeTruthy();
    rerender(
      <Alert.Root open={false} onOpenChange={onOpenChange}>
        <Alert.Title>Title</Alert.Title>
      </Alert.Root>
    );
    expect(queryByRole('status')).toBeNull();
    rerender(
      <Alert.Root open onOpenChange={onOpenChange}>
        <Alert.Title>Title</Alert.Title>
      </Alert.Root>
    );
    expect(getByRole('status')).toBeTruthy();
    unmount();
  });

  it('should not render when closed by default', () => {
    const { container, unmount } = render(
      <Alert.Root defaultOpen={false}>
        <Alert.Title>Title</Alert.Title>
      </Alert.Root>
    );
    expect(container.innerHTML).toBe('');
    unmount();
  });

  it('should wait for the exit animation before unmounting', () => {
    const onDismiss = vi.fn();
    const { container, getByRole, unmount } = render(
      <Alert.Root onDismiss={onDismiss} style={{ animationName: 'fade-out' }}>
        <Alert.Title>Title</Alert.Title>
        <Alert.Close />
      </Alert.Root>
    );
    fireEvent.click(getByRole('button', { name: 'Close' }));
    const alert = container.querySelector('[data-slot=alert]');
    expect(alert.getAttribute('data-state')).toBe('closed');
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.animationEnd(alert);
    expect(container.querySelector('[data-slot=alert]')).toBeNull();
    expect(onDismiss).toHaveBeenCalled();
    unmount();
  });

  it('should use the right role, colors and icon for each variant', () => {
    const variants = [
      ['default', 'status', 'bg-card', 'text-foreground'],
      ['info', 'status', 'bg-info-subtle', 'text-info'],
      ['success', 'status', 'bg-success-subtle', 'text-success'],
      ['warning', 'alert', 'bg-warning-subtle', 'text-warning'],
      ['danger', 'alert', 'bg-danger-subtle', 'text-danger'],
    ] as const;

    variants.forEach(([variant, role, bg, color]) => {
      const { getByRole, container, unmount } = render(
        <Alert.Root variant={variant}>
          <Alert.Icon />
          <Alert.Title>Title</Alert.Title>
        </Alert.Root>
      );
      const alert = getByRole(role);
      expect(alert.getAttribute('data-variant')).toBe(variant);
      expect(alert.className).toContain(bg);
      const icon = container.querySelector('[data-slot=alert-icon]');
      expect(icon.className).toContain(color);
      expect(icon.querySelector('svg')).toBeTruthy();
      unmount();
    });
  });

  it('should allow to override the role and the icon', () => {
    const { getByRole, getByTestId, unmount } = render(
      <Alert.Root variant="danger" role="status">
        <Alert.Icon><i data-testid="custom-icon" /></Alert.Icon>
        <Alert.Title>Title</Alert.Title>
      </Alert.Root>
    );
    expect(getByRole('status')).toBeTruthy();
    expect(getByTestId('custom-icon')).toBeTruthy();
    unmount();
  });

  it('should render as child', () => {
    const { container, unmount } = render(
      <Alert.Root asChild>
        <section>
          <Alert.Title asChild><h3>Title</h3></Alert.Title>
          <Alert.Description asChild><p>Content</p></Alert.Description>
        </section>
      </Alert.Root>
    );
    const alert = container.querySelector('section');
    expect(alert.getAttribute('data-slot')).toBe('alert');
    expect(alert.querySelector('h3').getAttribute('data-slot'))
      .toBe('alert-title');
    expect(alert.querySelector('p').getAttribute('data-slot'))
      .toBe('alert-description');
    unmount();
  });
});
