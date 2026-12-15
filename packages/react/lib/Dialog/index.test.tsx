import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import Button from '../Button';
import * as Dialog from '.';

describe('<Dialog />', () => {
  it('should render', async () => {
    const user = userEvent.setup();
    const { baseElement, unmount } = render(
      <Dialog.Root>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Title</Dialog.Title>
            <Dialog.Description>Description</Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>Body</Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByText('Open'));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(baseElement).toMatchSnapshot();
    unmount();
  });

  it('should render inside a given container', async () => {
    const { container, unmount } = render(
      <>
        <div className="container" />
        <Dialog.Root defaultOpen={true}>
          <Dialog.Content container=".container">
            <Dialog.Title>Title</Dialog.Title>
          </Dialog.Content>
        </Dialog.Root>
      </>
    );
    expect(
      container.querySelector('.container [data-slot="dialog-content"]')
    ).toBeTruthy();
    expect(
      container.querySelector('.container [data-slot="dialog-overlay"]')
    ).toBeTruthy();
    unmount();
  });

  it('should open and close using the context methods', async () => {
    const { result } = renderHook(() => Dialog.useDialog(), {
      wrapper: ({ children }) => (
        <Dialog.Root>
          { children }
          <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
        </Dialog.Root>
      ),
    });
    expect(result.current.opened).toBe(false);
    await act(async () => result.current.open());
    expect(result.current.opened).toBe(true);
    expect(screen.getByRole('dialog')).toBeTruthy();
    await act(async () => result.current.close());
    expect(result.current.opened).toBe(false);
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => result.current.toggle());
    expect(result.current.opened).toBe(true);
    await act(async () => result.current.toggle());
    expect(result.current.opened).toBe(false);
  });

  it('should not open if disabled', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { result } = renderHook(() => Dialog.useDialog(), {
      wrapper: ({ children }) => (
        <Dialog.Root disabled onOpenChange={onOpenChange}>
          { children }
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
        </Dialog.Root>
      ),
    });
    await act(async () => result.current.open());
    expect(result.current.opened).toBe(false);
    await user.click(screen.getByText('Open'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('should close when disabled prop changes', () => {
    const { rerender, unmount } = render(
      <Dialog.Root defaultOpen={true}>
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    expect(screen.getByRole('dialog')).toBeTruthy();
    rerender(
      <Dialog.Root defaultOpen={true} disabled>
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();
  });

  it('should close dialog when clicking on overlay', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { baseElement, unmount } = render(
      <Dialog.Root defaultOpen={true} onOpenChange={onOpenChange}>
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    await user.click(
      baseElement.querySelector('[data-slot="dialog-overlay"]')
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    unmount();
  });

  it('should not close dialog when clicking inside', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Dialog.Root defaultOpen={true}>
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    await user.click(screen.getByText('Title'));
    expect(screen.getByRole('dialog')).toBeTruthy();
    unmount();
  });

  it('should close dialog with escape key or close button', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Dialog.Root>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    await user.click(screen.getByText('Open'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByText('Open'));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();
  });

  it('should not close dialog if closable = false', async () => {
    const user = userEvent.setup();
    const { baseElement, unmount } = render(
      <Dialog.Root defaultOpen={true}>
        <Dialog.Content closable={false}>
          <Dialog.Title>Title</Dialog.Title>
          <Dialog.Close>Done</Dialog.Close>
        </Dialog.Content>
      </Dialog.Root>
    );
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    await user.click(
      baseElement.querySelector('[data-slot="dialog-overlay"]')
    );
    expect(screen.getByRole('dialog')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeTruthy();
    await user.click(screen.getByText('Done'));
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender, unmount } = render(
      <Dialog.Root open={false} onOpenChange={onOpenChange}>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    await user.click(screen.getByText('Open'));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(
      <Dialog.Root open={true} onOpenChange={onOpenChange}>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    expect(screen.getByRole('dialog')).toBeTruthy();
    unmount();
  });

  it('should allow to control the dialog from inside root', async () => {
    const user = userEvent.setup();

    const Comp = () => {
      const { open } = Dialog.useDialog();

      return <a onClick={open}>Open me</a>;
    };

    const { unmount } = render(
      <Dialog.Root>
        <Comp />
        <Dialog.Content><Dialog.Title>Title</Dialog.Title></Dialog.Content>
      </Dialog.Root>
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByText('Open me'));
    expect(screen.getByRole('dialog')).toBeTruthy();
    unmount();
  });

  it('should keep content mounted with forceMount', () => {
    const { unmount } = render(
      <Dialog.Root>
        <Dialog.Content forceMount>
          <Dialog.Title>Title</Dialog.Title>
        </Dialog.Content>
      </Dialog.Root>
    );
    expect(
      screen.getByRole('dialog', { hidden: true }).dataset.state
    ).toBe('closed');
    unmount();
  });

  it('should render a panel variant with accessible parts', async () => {
    const { unmount } = render(
      <Dialog.Root defaultOpen={true}>
        <Dialog.Content variant="panel" className="custom">
          <Dialog.Title>Title</Dialog.Title>
          <Dialog.Description>Description</Dialog.Description>
        </Dialog.Content>
      </Dialog.Root>
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog.dataset.variant).toBe('panel');
    expect(dialog.className).toContain('custom');
    expect(dialog.getAttribute('aria-labelledby'))
      .toBe(screen.getByText('Title').id);
    expect(dialog.getAttribute('aria-describedby'))
      .toBe(screen.getByText('Description').id);
    unmount();
  });

  it('should render a fullscreen variant', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { unmount } = render(
      <Dialog.Root defaultOpen={true} onOpenChange={onOpenChange}>
        <Dialog.Content variant="fullscreen">
          <Dialog.Title>Edit paywall</Dialog.Title>
          <Dialog.Body>Content</Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog.dataset.variant).toBe('fullscreen');
    expect(dialog.className).toContain('inset-0');
    expect(dialog.className).not.toContain('rounded-xl');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    unmount();
  });

  describe('as a confirmation', () => {
    const Confirm = ({ onDelete = () => {} }: { onDelete?: () => void }) => (
      <Dialog.Root defaultOpen>
        <Dialog.Content role="alertdialog" closable={false}>
          <Dialog.Header>
            <Dialog.Title>Delete paywall?</Dialog.Title>
            <Dialog.Description>This can&apos;t be undone.</Dialog.Description>
          </Dialog.Header>
          <Dialog.Footer>
            <Dialog.Close asChild>
              <Button variant="secondary">Cancel</Button>
            </Dialog.Close>
            <Dialog.Close asChild>
              <Button variant="destructive" onClick={onDelete}>Delete</Button>
            </Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    );

    it('should expose an alertdialog without close button and focus ' +
      'the first action', () => {
      const { unmount } = render(<Confirm />);
      const dialog = screen.getByRole('alertdialog');
      expect(dialog.getAttribute('aria-labelledby'))
        .toBe(screen.getByText('Delete paywall?').id);
      expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
      expect(document.activeElement)
        .toBe(screen.getByRole('button', { name: 'Cancel' }));
      unmount();
    });

    it('should not be dismissed with escape or outside clicks', async () => {
      const user = userEvent.setup();
      const { unmount } = render(<Confirm />);
      await user.keyboard('{Escape}');
      await user.click(document.querySelector('[data-slot=dialog-overlay]'));
      expect(screen.getByRole('alertdialog')).toBeTruthy();
      unmount();
    });

    it('should close on cancel and on action', async () => {
      const user = userEvent.setup();
      const onDelete = vi.fn();
      const { unmount, rerender } = render(<Confirm onDelete={onDelete} />);
      await user.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(onDelete).not.toHaveBeenCalled();
      rerender(<></>);
      rerender(<Confirm onDelete={onDelete} />);
      await user.click(screen.getByRole('button', { name: 'Delete' }));
      expect(onDelete).toHaveBeenCalled();
      expect(screen.queryByRole('alertdialog')).toBeNull();
      unmount();
    });
  });
});
