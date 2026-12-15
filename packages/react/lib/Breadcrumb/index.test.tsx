import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as Breadcrumb from '.';

describe('<Breadcrumb />', () => {
  it('should render', () => {
    const { container, unmount } = render(<Breadcrumb.Root />);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render a list of Breadcrumb items', () => {
    const { container, getByRole, getByText, unmount } = render(
      <Breadcrumb.Root>
        <Breadcrumb.Item href="#">test</Breadcrumb.Item>
        <Breadcrumb.Item>secondTest</Breadcrumb.Item>
      </Breadcrumb.Root>
    );
    expect(getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy();
    expect(getByRole('list').children.length).toBe(3);
    expect(getByText('test').tagName).toBe('A');
    expect(getByText('test').getAttribute('aria-current')).toBeNull();
    expect(getByText('secondTest').getAttribute('aria-current'))
      .toBe('page');
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render a collapsed Breadcrumb', async () => {
    const user = userEvent.setup();
    const { getByRole, queryByText, getByText, unmount } = render(
      <Breadcrumb.Root maxItems={3}>
        <Breadcrumb.Item>One</Breadcrumb.Item>
        <Breadcrumb.Item>Two</Breadcrumb.Item>
        <Breadcrumb.Item>Three</Breadcrumb.Item>
        <Breadcrumb.Item>Four</Breadcrumb.Item>
      </Breadcrumb.Root>
    );
    expect(getByRole('navigation').dataset.state).toBe('collapsed');
    expect(getByText('One')).toBeTruthy();
    expect(getByText('Two')).toBeTruthy();
    expect(queryByText('Three')).toBeNull();
    expect(getByText('Four')).toBeTruthy();
    await user.click(getByRole('button', { name: 'Show all items' }));
    expect(getByRole('navigation').dataset.state).toBe('expanded');
    expect(getByText('Three')).toBeTruthy();
    expect(queryByText('Show all items')).toBeNull();
    unmount();
  });

  it('should not collapse when there are not more items than maxItems',
    () => {
      const { queryByRole, unmount } = render(
        <Breadcrumb.Root maxItems={2}>
          <Breadcrumb.Item>One</Breadcrumb.Item>
          <Breadcrumb.Item>Two</Breadcrumb.Item>
        </Breadcrumb.Root>
      );
      expect(queryByRole('button')).toBeNull();
      unmount();
    });

  it('should allow to conditionnaly add items inside fragments',
    async () => {
      const user = userEvent.setup();
      const { getByRole, getByText, queryByText, unmount } = render(
        <Breadcrumb.Root maxItems={3}>
          <Breadcrumb.Item>One</Breadcrumb.Item>
          <Breadcrumb.Item>Two</Breadcrumb.Item>
          <>
            <Breadcrumb.Item>Three</Breadcrumb.Item>
            <Breadcrumb.Item>Four</Breadcrumb.Item>
          </>
        </Breadcrumb.Root>
      );
      expect(queryByText('Three')).toBeNull();
      expect(getByText('Four')).toBeTruthy();
      await user.click(getByRole('button', { name: 'Show all items' }));
      expect(getByText('Three')).toBeTruthy();
      expect(getByText('Four').getAttribute('aria-current')).toBe('page');
      unmount();
    });

  it('should allow to render from items prop', () => {
    const { getAllByRole, unmount } = render(
      <Breadcrumb.Root items={['One', 'Two', 'Three']} />
    );
    expect(getAllByRole('listitem').length).toBe(3);
    unmount();
  });

  it('should allow to render from items prop with maxItems', async () => {
    const user = userEvent.setup();
    const { container, getByRole, getByText, queryByText, unmount } = render(
      <Breadcrumb.Root
        items={['One', 'Two', 'Three', 'Four']}
        maxItems={3}
        ellipsisLabel="Expand"
      />
    );
    expect(container).toMatchSnapshot('Collapsed');
    expect(queryByText('Three')).toBeNull();
    await user.click(getByRole('button', { name: 'Expand' }));
    expect(getByText('Three')).toBeTruthy();
    unmount();
  });

  it('should allow to render items as child links', () => {
    const { getByRole, unmount } = render(
      <Breadcrumb.Root>
        <Breadcrumb.Item asChild>
          <a href="/access">Access</a>
        </Breadcrumb.Item>
        <Breadcrumb.Item current={false}>Paywalls</Breadcrumb.Item>
      </Breadcrumb.Root>
    );
    const link = getByRole('link', { name: 'Access' });
    expect(link.dataset.slot).toBe('breadcrumb-link');
    expect(link.getAttribute('href')).toBe('/access');
    expect(link.className).toContain('text-muted-foreground');
    unmount();
  });

  it('should allow a custom separator', () => {
    const { getAllByText, unmount } = render(
      <Breadcrumb.Root
        separator={<Breadcrumb.Separator>/</Breadcrumb.Separator>}
      >
        <Breadcrumb.Item>One</Breadcrumb.Item>
        <Breadcrumb.Item>Two</Breadcrumb.Item>
        <Breadcrumb.Item>Three</Breadcrumb.Item>
      </Breadcrumb.Root>
    );
    expect(getAllByText('/').length).toBe(2);
    unmount();
  });
});
