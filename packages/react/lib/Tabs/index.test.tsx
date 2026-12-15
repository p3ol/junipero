import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import * as Tabs from '.';

describe('<Tabs />', () => {
  it('should render', () => {
    const { container, unmount } = render(
      <Tabs.Root defaultValue="one">
        <Tabs.List>
          <Tabs.Trigger value="one">Tab 1</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="one">Content</Tabs.Content>
      </Tabs.Root>
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should fire onValueChange & onToggle events when changing tab',
    async () => {
      const user = userEvent.setup();
      const onToggle = vi.fn();
      const onValueChange = vi.fn();
      const { getByRole, getByText, queryByText, unmount } = render(
        <Tabs.Root
          defaultValue="0"
          onToggle={onToggle}
          onValueChange={onValueChange}
        >
          <Tabs.List>
            <Tabs.Trigger value="0">Tab 1</Tabs.Trigger>
            <Tabs.Trigger value="1">Tab 2</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="0">One</Tabs.Content>
          <Tabs.Content value="1">Two</Tabs.Content>
        </Tabs.Root>
      );
      expect(getByText('One')).toBeTruthy();
      await user.click(getByRole('tab', { name: 'Tab 2' }));
      expect(onValueChange).toHaveBeenCalledWith('1');
      expect(onToggle).toHaveBeenCalledWith(1);
      expect(getByRole('tab', { name: 'Tab 2' }).dataset.state)
        .toBe('active');
      expect(getByText('Two')).toBeTruthy();
      expect(queryByText('One')).toBeNull();
      unmount();
    });

  it('shouldn\'t change active tab if tab is disabled', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { getByRole, getByText, unmount } = render(
      <Tabs.Root defaultValue="0" onToggle={onToggle}>
        <Tabs.List>
          <Tabs.Trigger value="0">Tab 1</Tabs.Trigger>
          <Tabs.Trigger value="1" disabled>Tab 2</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="0">One</Tabs.Content>
        <Tabs.Content value="1">Two</Tabs.Content>
      </Tabs.Root>
    );
    await user.click(getByRole('tab', { name: 'Tab 2' }));
    expect(onToggle).not.toHaveBeenCalled();
    expect(getByRole('tab', { name: 'Tab 2' }).dataset.disabled).toBe('');
    expect(getByText('One')).toBeTruthy();
    unmount();
  });

  it('should disable every tab when root is disabled', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { getAllByRole, unmount } = render(
      <Tabs.Root
        disabled
        tabs={[
          { title: 'Tab 1', content: 'One' },
          { title: 'Tab 2', content: 'Two' },
        ]}
        onToggle={onToggle}
      />
    );
    const tabs = getAllByRole('tab') as HTMLButtonElement[];
    expect(tabs.every(t => t.disabled)).toBe(true);
    await user.click(tabs[1]);
    expect(onToggle).not.toHaveBeenCalled();
    unmount();
  });

  it('should allow to render tabs from prop', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    const { container, getByRole, getByText, unmount } = render(
      <Tabs.Root
        tabs={[
          { title: 'Tab 1', content: 'One' },
          { title: 'Tab 2', content: 'Two' },
          { title: 'Tab 3', content: 'Three', disabled: true },
          { title: 'Tab 4', content: 'Four', props: { disabled: true } },
        ]}
        onToggle={onToggle}
      />
    );
    expect(getByText('One')).toBeTruthy();
    expect(container).toMatchSnapshot('First tab');
    await user.click(getByText('Tab 2'));
    expect(onToggle).toHaveBeenCalledWith(1);
    expect(getByText('Two')).toBeTruthy();
    expect((getByRole('tab', { name: 'Tab 3' }) as HTMLButtonElement)
      .disabled).toBe(true);
    expect((getByRole('tab', { name: 'Tab 4' }) as HTMLButtonElement)
      .disabled).toBe(true);
    unmount();
  });

  it('should select the tab given by active and follow its changes', () => {
    const tabs = [
      { title: 'Tab 1', content: 'One' },
      { title: 'Tab 2', content: 'Two' },
    ];
    const { getByText, rerender, unmount } = render(
      <Tabs.Root tabs={tabs} active={1} />
    );
    expect(getByText('Two')).toBeTruthy();
    rerender(<Tabs.Root tabs={tabs} active={0} />);
    expect(getByText('One')).toBeTruthy();
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, getByText, unmount } = render(
      <Tabs.Root value="a" onValueChange={onValueChange}>
        <Tabs.List>
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tabs.Trigger value="b">B</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="a">Content A</Tabs.Content>
        <Tabs.Content value="b">Content B</Tabs.Content>
      </Tabs.Root>
    );
    await user.click(getByRole('tab', { name: 'B' }));
    expect(onValueChange).toHaveBeenCalledWith('b');
    expect(getByText('Content A')).toBeTruthy();
    unmount();
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();
    const { getByRole, getByText, unmount } = render(
      <Tabs.Root
        tabs={[
          { title: 'Tab 1', content: 'One' },
          { title: 'Tab 2', content: 'Two' },
        ]}
      />
    );
    await user.tab();
    expect(document.activeElement).toBe(getByRole('tab', { name: 'Tab 1' }));
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(getByRole('tab', { name: 'Tab 2' }));
    expect(getByText('Two')).toBeTruthy();
    unmount();
  });

  it('should pass the variant down to triggers', () => {
    const { getByRole, unmount } = render(
      <Tabs.Root variant="segmented" defaultValue="a">
        <Tabs.List>
          <Tabs.Trigger value="a">A</Tabs.Trigger>
        </Tabs.List>
        <Tabs.List variant="line">
          <Tabs.Trigger value="b">B</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    );
    expect(getByRole('tab', { name: 'A' }).dataset.variant)
      .toBe('segmented');
    expect(getByRole('tab', { name: 'A' }).className)
      .toContain('bg-background');
    expect(getByRole('tab', { name: 'B' }).dataset.variant).toBe('line');
    unmount();
  });
});
