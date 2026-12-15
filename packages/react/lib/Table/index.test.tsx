import { useState } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import * as Table from '.';

type Person = { name: string; age: number };

const people: Person[] = [
  { name: 'John', age: 25 },
  { name: 'Jane', age: 30 },
  { name: 'Jack', age: 20 },
];

const sort = (items: Person[], { column, asc }: Table.TableOrder) =>
  [...items].sort((a, b) => {
    const aVal = a[column as keyof Person];
    const bVal = b[column as keyof Person];
    const result = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;

    return asc ? result : -result;
  });

const getNames = (container: HTMLElement) => Array
  .from(container.querySelectorAll('tbody tr td:first-child'))
  .map(td => td.textContent);

describe('<Table />', () => {
  it('should render using props', () => {
    const { container, getAllByRole, unmount } = render(
      <Table.Root columns={['name', 'age']}>
        <Table.Row item={['John', 25]} />
        <Table.Row item={['Jane', 30]} />
      </Table.Root>
    );
    expect(getAllByRole('columnheader').map(th => th.textContent))
      .toEqual(['name', 'age']);
    expect(getAllByRole('row').length).toBe(3);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render using children', () => {
    const { getAllByRole, getByText, unmount } = render(
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell column="name">Name</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell column="age" numeric>
              Age
            </Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>John</Table.Cell>
            <Table.Cell numeric>25</Table.Cell>
          </Table.Row>
          <Table.Row selected>
            <Table.Cell>Jane</Table.Cell>
            <Table.Cell numeric>30</Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell>Total</Table.Cell>
            <Table.Cell numeric>55</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
    );
    expect(getAllByRole('columnheader').map(th => th.textContent))
      .toEqual(['Name', 'Age']);
    expect(getByText('25').className).toContain('tabular-nums');
    expect(getByText('25').className).toContain('text-right');
    expect(getByText('Jane').parentElement.dataset.state).toBe('selected');
    expect(getByText('John').parentElement.className)
      .toContain('hover:bg-accent');
    expect(getByText('Total').parentElement.className)
      .not.toContain('hover:bg-accent');
    expect(getAllByRole('columnheader')[0].getAttribute('aria-sort'))
      .toBeNull();
    unmount();
  });

  it('should allow to reorder content', async () => {
    const user = userEvent.setup();

    const Comp = () => {
      const [items, setItems] = useState(people);

      return (
        <Table.Root
          columns={[{ id: 'name', title: 'Name' }, { id: 'age', title: 'Age' }]}
          onOrder={order => setItems(it => sort(it, order))}
        >
          { items.map(item => (
            <Table.Row key={item.name} item={[item.name, item.age]} />
          )) }
        </Table.Root>
      );
    };

    const { container, getByRole, unmount } = render(<Comp />);
    const header = getByRole('columnheader', { name: 'Name' });
    expect(header.getAttribute('aria-sort')).toBe('none');
    expect(getNames(container)).toEqual(['John', 'Jane', 'Jack']);

    await user.click(getByRole('button', { name: 'Name' }));
    expect(header.getAttribute('aria-sort')).toBe('descending');
    expect(getNames(container)).toEqual(['John', 'Jane', 'Jack']);

    await user.click(getByRole('button', { name: 'Name' }));
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    expect(getNames(container)).toEqual(['Jack', 'Jane', 'John']);

    await user.click(getByRole('button', { name: 'Name' }));
    expect(header.getAttribute('aria-sort')).toBe('none');

    await user.click(getByRole('button', { name: 'Age' }));
    expect(header.getAttribute('aria-sort')).toBe('none');
    expect(getByRole('columnheader', { name: 'Age' })
      .getAttribute('aria-sort')).toBe('descending');
    expect(getNames(container)).toEqual(['Jane', 'John', 'Jack']);
    unmount();
  });

  it('should allow to handle order state from outside', async () => {
    const user = userEvent.setup();
    const onOrder = vi.fn();

    const Comp = () => {
      const [order, setOrder] = useState<Table.TableOrder>({
        column: 'name',
        asc: false,
      });
      const [items, setItems] = useState(people);

      return (
        <Table.Root
          columns={['name', 'age']}
          order={order}
          onOrder={o => {
            onOrder(o);
            setOrder(o);
            setItems(it => sort(it, o));
          }}
        >
          { items.map(item => (
            <Table.Row key={item.name} item={[item.name, item.age]} />
          )) }
        </Table.Root>
      );
    };

    const { container, getByRole, unmount } = render(<Comp />);
    expect(getByRole('columnheader', { name: 'name' })
      .getAttribute('aria-sort')).toBe('descending');

    await user.click(getByRole('button', { name: 'name' }));
    expect(onOrder).toHaveBeenCalledWith({ column: 'name', asc: true });
    expect(getByRole('columnheader', { name: 'name' })
      .getAttribute('aria-sort')).toBe('ascending');
    expect(getNames(container)).toEqual(['Jack', 'Jane', 'John']);
    unmount();
  });

  it('should not change order when controlled without update', async () => {
    const user = userEvent.setup();
    const onOrder = vi.fn();
    const { getByRole, unmount } = render(
      <Table.Root
        columns={['name']}
        order={{ column: 'name', asc: true }}
        onOrder={onOrder}
      />
    );
    await user.click(getByRole('button', { name: 'name' }));
    expect(onOrder).toHaveBeenCalledWith({ column: 'name', asc: null });
    expect(getByRole('columnheader').getAttribute('aria-sort'))
      .toBe('ascending');
    unmount();
  });

  it('should allow to disable order on column', async () => {
    const user = userEvent.setup();
    const onOrder = vi.fn();
    const { getByText, queryByRole, getByRole, unmount } = render(
      <Table.Root onOrder={onOrder}>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell column="name" orderable={false}>
              Name
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell column="age">Age</Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          { people.map(item => (
            <Table.Row key={item.name} item={[item.name, item.age]} />
          )) }
        </Table.Body>
      </Table.Root>
    );

    await user.click(getByText('Name'));
    expect(onOrder).not.toHaveBeenCalled();
    expect(queryByRole('button', { name: 'Name' })).toBeNull();
    expect(getByRole('button', { name: 'Age' })).toBeTruthy();
    unmount();
  });

  it('should allow to disable order on columns from props', () => {
    const { queryAllByRole, unmount } = render(
      <Table.Root
        orderable={false}
        onOrder={() => {}}
        columns={['name', 'age']}
      />
    );
    expect(queryAllByRole('button').length).toBe(0);
    unmount();
  });

  it('should expose table state through useTable', async () => {
    const user = userEvent.setup();

    const Active = () => {
      const { active, asc } = Table.useTable();

      return <Table.Row item={[`${active}:${asc}`]} />;
    };

    const { getByText, getByRole, unmount } = render(
      <Table.Root columns={['name']} onOrder={() => {}}>
        <Active />
      </Table.Root>
    );
    await user.click(getByRole('button', { name: 'name' }));
    expect(getByText('name:false')).toBeTruthy();
    unmount();
  });
});
