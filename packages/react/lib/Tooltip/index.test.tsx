import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import * as Tooltip from '.';

describe('<Tooltip />', () => {
  it('should render', async () => {
    const user = userEvent.setup();
    const { baseElement, unmount } = render(
      <Tooltip.Provider delayDuration={0}>
        <Tooltip.Root>
          <Tooltip.Trigger>Foo</Tooltip.Trigger>
          <Tooltip.Content>Bar</Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>
    );
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.hover(screen.getByText('Foo'));
    expect((await screen.findByRole('tooltip')).textContent).toBe('Bar');
    expect(baseElement).toMatchSnapshot();
    await user.unhover(screen.getByText('Foo'));
    await user.pointer({
      target: document.body,
      coords: { clientX: 100, clientY: 100 },
    });
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    unmount();
  });

  it('should work without an explicit provider', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Tooltip.Root delayDuration={0}>
        <Tooltip.Trigger>Foo</Tooltip.Trigger>
        <Tooltip.Content>Bar</Tooltip.Content>
      </Tooltip.Root>
    );
    await user.hover(screen.getByText('Foo'));
    expect(await screen.findByRole('tooltip')).toBeTruthy();
    expect(screen.getByText('Foo').getAttribute('aria-describedby'))
      .toBe(screen.getByRole('tooltip').id);
    unmount();
  });

  it('should open on focus and close on escape', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { unmount } = render(
      <Tooltip.Root onOpenChange={onOpenChange}>
        <Tooltip.Trigger>Foo</Tooltip.Trigger>
        <Tooltip.Content>Bar</Tooltip.Content>
      </Tooltip.Root>
    );
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeTruthy();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    unmount();
  });

  it('should render an arrow by default', () => {
    const { rerender, unmount } = render(
      <Tooltip.Root open={true}>
        <Tooltip.Trigger>Foo</Tooltip.Trigger>
        <Tooltip.Content>Bar</Tooltip.Content>
      </Tooltip.Root>
    );
    expect(document.querySelector('[data-slot="tooltip-arrow"]'))
      .toBeTruthy();
    rerender(
      <Tooltip.Root open={true}>
        <Tooltip.Trigger>Foo</Tooltip.Trigger>
        <Tooltip.Content arrow={false}>Bar</Tooltip.Content>
      </Tooltip.Root>
    );
    expect(document.querySelector('[data-slot="tooltip-arrow"]')).toBeNull();
    unmount();
  });
});

describe('<Tooltip.Simple />', () => {
  it('should render', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Tooltip.Simple text="Bar" delayDuration={0}>
        <span>Foo</span>
      </Tooltip.Simple>
    );
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.hover(screen.getByText('Foo'));
    expect((await screen.findByRole('tooltip')).textContent).toBe('Bar');
    await user.unhover(screen.getByText('Foo'));
    await user.pointer({
      target: document.body,
      coords: { clientX: 100, clientY: 100 },
    });
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    unmount();
  });

  it('should wrap text children inside a span', () => {
    const { container, unmount } = render(
      <Tooltip.Simple text="Bar">Foo</Tooltip.Simple>
    );
    expect(container.querySelector('span[data-slot="tooltip-trigger"]')
      ?.textContent).toBe('Foo');
    unmount();
  });

  it('should also render tooltip when using click as trigger', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Tooltip.Simple text="Bar" trigger="click" delayDuration={0}>
        Foo
      </Tooltip.Simple>
    );
    await user.hover(screen.getByText('Foo'));
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.click(screen.getByText('Foo'));
    expect(screen.getByRole('tooltip')).toBeTruthy();
    await user.hover(document.body);
    expect(screen.getByRole('tooltip')).toBeTruthy();
    await user.click(screen.getByText('Foo'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.click(screen.getByText('Foo'));
    expect(screen.getByRole('tooltip')).toBeTruthy();
    await user.click(document.body);
    expect(screen.queryByRole('tooltip')).toBeNull();
    unmount();
  });

  it('should only open when controlled if trigger is manual', async () => {
    const user = userEvent.setup();
    const { rerender, unmount } = render(
      <Tooltip.Simple text="Bar" trigger="manual" delayDuration={0}>
        <button>Foo</button>
      </Tooltip.Simple>
    );
    await user.hover(screen.getByText('Foo'));
    await user.click(screen.getByText('Foo'));
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(screen.queryByRole('tooltip')).toBeNull();
    rerender(
      <Tooltip.Simple text="Bar" trigger="manual" open={true}>
        <button>Foo</button>
      </Tooltip.Simple>
    );
    expect(screen.getByRole('tooltip')).toBeTruthy();
    unmount();
  });

  it('should automatically close tooltip when disabled prop changes', () => {
    const { rerender, unmount } = render(
      <Tooltip.Simple text="Bar" defaultOpen={true}>Foo</Tooltip.Simple>
    );
    expect(screen.getByRole('tooltip')).toBeTruthy();
    rerender(
      <Tooltip.Simple text="Bar" defaultOpen={true} disabled>
        Foo
      </Tooltip.Simple>
    );
    expect(screen.queryByRole('tooltip')).toBeNull();
    unmount();
  });

  it('shouldn\'t open tooltip if disabled', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Tooltip.Simple text="Bar" disabled delayDuration={0}>
        <button>Foo</button>
      </Tooltip.Simple>
    );
    await user.hover(screen.getByText('Foo'));
    await user.tab();
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(screen.queryByRole('tooltip')).toBeNull();
    unmount();
  });

  it('should be able render inside another container using portals', () => {
    const { container: target, unmount: unmountContainer } = render(
      <div className="test-container" />
    );
    const { unmount } = render(
      <Tooltip.Simple text="Bar" container=".test-container" open={true}>
        Foo
      </Tooltip.Simple>
    );
    expect(target.querySelector('.test-container [role="tooltip"]'))
      .toBeTruthy();
    unmount();
    unmountContainer();
  });

  it('should keep tooltip in dom with forceMount', () => {
    const { unmount } = render(
      <Tooltip.Simple text="Bar" forceMount>Foo</Tooltip.Simple>
    );
    expect(document.querySelector('[data-slot="tooltip-content"]')
      ?.getAttribute('data-state')).toBe('closed');
    unmount();
  });

  it('should open without delay by default', async () => {
    const user = userEvent.setup();
    const { getByText, unmount } = render(
      <Tooltip.Simple text="Copy link">
        <button>Copy</button>
      </Tooltip.Simple>
    );
    await user.hover(getByText('Copy'));
    expect(document.querySelector('[data-slot=tooltip-content]'))
      .not.toBeNull();
    unmount();
  });
});
