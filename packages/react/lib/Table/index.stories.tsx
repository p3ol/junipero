import { useMemo, useState } from 'react';
import { action } from 'storybook/actions';

import Badge, { type BadgeVariant } from '../Badge';
import Checkbox from '../Checkbox';
import IconButton from '../IconButton';
import { Ellipsis } from '../icons';
import * as Pagination from '../Pagination';
import * as Table from '.';

export default { title: 'react/Table' };

type Paywall = {
  name: string;
  status: [string, BadgeVariant];
  views?: number;
  conversions?: number;
  updated: string;
};

const paywalls: Paywall[] = [
  {
    name: 'Premium annual',
    status: ['Active', 'success'],
    views: 128402,
    conversions: 6170,
    updated: '2 h ago',
  },
  {
    name: 'Discovery offer',
    status: ['Draft', 'default'],
    updated: 'yesterday',
  },
  {
    name: 'Sport newsletter',
    status: ['Active', 'success'],
    views: 54019,
    conversions: 2233,
    updated: '12 Dec',
  },
  {
    name: 'Black Friday',
    status: ['Ended', 'outline'],
    views: 311876,
    conversions: 18940,
    updated: '2 Dec',
  },
  {
    name: 'Subscriber win-back',
    status: ['Paused', 'warning'],
    views: 8702,
    conversions: 412,
    updated: '28 Nov',
  },
];

export const Basic = () => (
  <Table.Root columns={['Name', 'Age']} className="w-96">
    <Table.Row item={['John', 25]} />
    <Table.Row item={['Jane', 30]} />
  </Table.Root>
);

export const Example = () => {
  const [selected, setSelected] = useState<string[]>(['Sport newsletter']);
  const [order, setOrder] = useState<Table.TableOrder>();
  const [page, setPage] = useState(1);

  const items = useMemo(() => {
    if (!order || order.asc === null) {
      return paywalls;
    }

    return [...paywalls].sort((a, b) => {
      const aVal = a[order.column as 'views'] ?? -1;
      const bVal = b[order.column as 'views'] ?? -1;

      return (aVal > bVal ? 1 : aVal < bVal ? -1 : 0) * (order.asc ? 1 : -1);
    });
  }, [order]);

  const toggle = (name: string, checked: boolean) => setSelected(s =>
    checked ? [...s, name] : s.filter(n => n !== name)
  );

  return (
    <div className="w-[802px] overflow-hidden rounded-xl border border-border">
      <Table.Root order={order} onOrder={setOrder}>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell className="w-11">
              <Checkbox
                aria-label="Select all"
                checked={selected.length === paywalls.length
                  ? true
                  : selected.length ? 'indeterminate' : false}
                onCheckedChange={checked => setSelected(
                  checked === true ? paywalls.map(p => p.name) : []
                )}
              />
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell column="name">
              Paywall
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell orderable={false}>
              Status
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell column="views" numeric>
              Views
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell column="conversions" numeric>
              Conversions
            </Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Updated</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell className="w-12" />
          </Table.Row>
        </Table.Header>
        <Table.Body>
          { items.map(paywall => (
            <Table.Row
              key={paywall.name}
              selected={selected.includes(paywall.name)}
            >
              <Table.Cell>
                <Checkbox
                  aria-label={`Select ${paywall.name}`}
                  checked={selected.includes(paywall.name)}
                  onCheckedChange={checked =>
                    toggle(paywall.name, checked === true)}
                />
              </Table.Cell>
              <Table.Cell className="font-medium">{ paywall.name }</Table.Cell>
              <Table.Cell>
                <Badge variant={paywall.status[1]}>
                  { paywall.status[0] }
                </Badge>
              </Table.Cell>
              <Table.Cell numeric>
                { paywall.views?.toLocaleString('en-US') ?? '—' }
              </Table.Cell>
              <Table.Cell numeric>
                { paywall.conversions?.toLocaleString('en-US') ?? '—' }
              </Table.Cell>
              <Table.Cell className="text-small text-muted-foreground">
                { paywall.updated }
              </Table.Cell>
              <Table.Cell className="px-2">
                <IconButton
                  variant="ghost"
                  size="1"
                  aria-label={`${paywall.name} actions`}
                >
                  <Ellipsis />
                </IconButton>
              </Table.Cell>
            </Table.Row>
          )) }
        </Table.Body>
      </Table.Root>
      <Pagination.Root
        aria-label="Paywalls pagination"
        className="bg-card"
        page={page}
        total={48}
        pageSize={5}
        onPageChange={setPage}
      >
        <Pagination.Summary>
          { ({ from, to, total }) => `${from}–${to} of ${total} paywalls` }
        </Pagination.Summary>
        <Pagination.Controls>
          <Pagination.Previous aria-label="Previous page" />
          <Pagination.Next aria-label="Next page" />
        </Pagination.Controls>
      </Pagination.Root>
    </div>
  );
};

export const Orderable = () => (
  <Table.Root
    className="w-96"
    defaultOrder={{ column: 'name', asc: true }}
    columns={[
      { id: 'name', title: 'Name' },
      { id: 'age', title: 'Age', numeric: true },
      { id: 'city', title: 'City', orderable: false },
    ]}
    onOrder={action('order')}
  >
    <Table.Row>
      <Table.Cell>John</Table.Cell>
      <Table.Cell numeric>25</Table.Cell>
      <Table.Cell>Paris</Table.Cell>
    </Table.Row>
    <Table.Row>
      <Table.Cell>Jane</Table.Cell>
      <Table.Cell numeric>30</Table.Cell>
      <Table.Cell>Lyon</Table.Cell>
    </Table.Row>
  </Table.Root>
);

export const WithFooter = () => (
  <div className="w-96 overflow-hidden rounded-xl border border-border">
    <Table.Root>
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeaderCell>Offer</Table.ColumnHeaderCell>
          <Table.ColumnHeaderCell numeric>Revenue</Table.ColumnHeaderCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row item={['Premium annual', '12,400']} />
        <Table.Row item={['Discovery offer', '3,200']} />
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.Cell>Total</Table.Cell>
          <Table.Cell numeric>15,600</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  </div>
);
