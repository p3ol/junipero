import type { ReactNode } from 'react';
import {
  act,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import * as DropdownMenu from '.';

describe('<DropdownMenu />', () => {
  it('should render', async () => {
    const user = userEvent.setup();
    const { baseElement, unmount } = render(
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Label>Paywall</DropdownMenu.Label>
          <DropdownMenu.Item>
            Edit
            <DropdownMenu.Shortcut>⌘E</DropdownMenu.Shortcut>
          </DropdownMenu.Item>
          <DropdownMenu.Separator />
          <DropdownMenu.Item variant="destructive">Delete</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    expect(screen.queryByRole('menu')).toBeNull();
    await user.click(screen.getByText('Click me'));
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(baseElement).toMatchSnapshot();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    unmount();
  });

  it('should auto close when disabled prop changes', async () => {
    const user = userEvent.setup();
    const { rerender, unmount } = render(
      <DropdownMenu.Root defaultOpen={true}>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    expect(screen.getByRole('menu')).toBeTruthy();
    rerender(
      <DropdownMenu.Root defaultOpen={true} disabled>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    expect(screen.queryByRole('menu')).toBeNull();
    await user.click(screen.getByText('Click me'));
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByText('Click me').dataset.disabled).toBe('');
    unmount();
  });

  it('should allow to render menu inside another element', () => {
    const { container, unmount } = render(
      <>
        <div id="menu-container" />
        <DropdownMenu.Root defaultOpen={true}>
          <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
          <DropdownMenu.Content container="#menu-container">
            <DropdownMenu.Item>Item 1</DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </>
    );
    expect(container.querySelector('#menu-container [role="menu"]'))
      .toBeTruthy();
    unmount();
  });

  it('should allow to use groups', () => {
    const { unmount } = render(
      <DropdownMenu.Root defaultOpen={true}>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Group>
            <DropdownMenu.Label>Group 1</DropdownMenu.Label>
            <DropdownMenu.Item>Item 1</DropdownMenu.Item>
            <DropdownMenu.Item>Item 2</DropdownMenu.Item>
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Label>Group 2</DropdownMenu.Label>
            <DropdownMenu.Item>Item 3</DropdownMenu.Item>
            <DropdownMenu.Item>Item 4</DropdownMenu.Item>
          </DropdownMenu.Group>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    const groups = screen.getAllByRole('group');
    expect(groups).toHaveLength(2);
    expect(groups[0].textContent).toBe('Group 1Item 1Item 2');
    expect(groups[1].textContent).toBe('Group 2Item 3Item 4');
    unmount();
  });

  it('should select items with keyboard and close', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { unmount } = render(
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
          <DropdownMenu.Item disabled>Item 2</DropdownMenu.Item>
          <DropdownMenu.Item onSelect={onSelect}>Item 3</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    screen.getByText('Click me').focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('menu')).toBeTruthy();
    await waitFor(() => expect(document.activeElement)
      .toBe(screen.getByText('Item 1')));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByText('Item 3'));
    expect(screen.getByText('Item 3').dataset.highlighted).toBe('');
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalled();
    expect(screen.queryByRole('menu')).toBeNull();
    unmount();
  });

  it('should support checkbox and radio items', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onValueChange = vi.fn();
    const { unmount } = render(
      <DropdownMenu.Root defaultOpen={true}>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.CheckboxItem
            checked={true}
            onCheckedChange={onCheckedChange}
          >
            Show drafts
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.RadioGroup value="a" onValueChange={onValueChange}>
            <DropdownMenu.RadioItem value="a">A</DropdownMenu.RadioItem>
            <DropdownMenu.RadioItem value="b">B</DropdownMenu.RadioItem>
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    const checkbox = screen.getByRole('menuitemcheckbox');
    expect(checkbox.getAttribute('aria-checked')).toBe('true');
    expect(checkbox.querySelector('svg')).toBeTruthy();
    expect(screen.getByRole('menuitemradio', { name: 'A' })
      .getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('menuitemradio', { name: 'B' })
      .querySelector('svg')).toBeNull();
    await user.click(checkbox);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    unmount();
  });

  it('should open sub menus', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <DropdownMenu.Root defaultOpen={true}>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Sub>
            <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
            <DropdownMenu.SubContent>
              <DropdownMenu.Item>Email</DropdownMenu.Item>
            </DropdownMenu.SubContent>
          </DropdownMenu.Sub>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    expect(screen.queryByText('Email')).toBeNull();
    screen.getByText('Share').focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByText('Share').dataset.state).toBe('open');
    unmount();
  });

  it('should open on hover when trigger is hover', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { unmount } = render(
      <DropdownMenu.Root trigger="hover" onOpenChange={onOpenChange}>
        <DropdownMenu.Trigger>Hover me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    await user.hover(screen.getByText('Hover me'));
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    await user.unhover(screen.getByText('Hover me'));
    await user.hover(screen.getByRole('menu'));
    await new Promise(resolve => setTimeout(resolve, 150));
    expect(screen.getByRole('menu')).toBeTruthy();
    await user.unhover(screen.getByRole('menu'));
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    unmount();
  });

  it('should not open on click when trigger is manual', async () => {
    const user = userEvent.setup();
    const { rerender, unmount } = render(
      <DropdownMenu.Root trigger="manual">
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    await user.click(screen.getByText('Click me'));
    expect(screen.queryByRole('menu')).toBeNull();
    rerender(
      <DropdownMenu.Root trigger="manual" open={true}>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    expect(screen.getByRole('menu')).toBeTruthy();
    unmount();
  });

  it('should keep the menu in dom with forceMount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger>Click me</DropdownMenu.Trigger>
        <DropdownMenu.Content forceMount>
          <DropdownMenu.Item>Item 1</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );
    expect(screen.getByRole('menu', { hidden: true }).dataset.state)
      .toBe('closed');
    await user.click(screen.getByText('Click me'));
    expect(screen.getByRole('menu').dataset.state).toBe('open');
    unmount();
  });
});

describe('useDropdownMenu()', () => {
  it('should render hook', () => {
    const { result } = renderHook(() => DropdownMenu.useDropdownMenu(), {
      wrapper: DropdownMenu.Root,
    });
    expect(Object.keys(result.current)).toEqual(expect.arrayContaining([
      'opened',
      'disabled',
      'trigger',
      'toggle',
      'open',
      'close',
    ]));
  });

  it('should set hook with props', () => {
    const { result } = renderHook(() => DropdownMenu.useDropdownMenu(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <DropdownMenu.Root defaultOpen={true} trigger="hover">
          { children }
        </DropdownMenu.Root>
      ),
    });
    expect(result.current.opened).toBe(true);
    expect(result.current.trigger).toBe('hover');
  });

  it('should open and close dropdown', () => {
    const onOpenChange = vi.fn();
    const { result } = renderHook(() => DropdownMenu.useDropdownMenu(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <DropdownMenu.Root onOpenChange={onOpenChange}>
          { children }
        </DropdownMenu.Root>
      ),
    });
    expect(result.current.opened).toBe(false);

    act(() => result.current.open());
    expect(result.current.opened).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    act(() => result.current.close());
    expect(result.current.opened).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    act(() => result.current.toggle());
    expect(result.current.opened).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    act(() => result.current.toggle());
    expect(result.current.opened).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should not open and close dropdown if disabled', () => {
    const onOpenChange = vi.fn();
    const { result } = renderHook(() => DropdownMenu.useDropdownMenu(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <DropdownMenu.Root disabled onOpenChange={onOpenChange}>
          { children }
        </DropdownMenu.Root>
      ),
    });
    act(() => result.current.open());
    expect(result.current.opened).toBe(false);
    act(() => result.current.toggle());
    expect(result.current.opened).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
