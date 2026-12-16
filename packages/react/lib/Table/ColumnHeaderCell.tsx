import type { ComponentPropsWithRef } from 'react';
import { classNames, exists } from '@junipero/core';

import { useTable } from './context';
import { ArrowDown, ArrowUp, ArrowUpDown } from '../icons';

export declare interface TableColumnHeaderCellProps
  extends ComponentPropsWithRef<'th'> {
  column?: string | number;
  numeric?: boolean;
  orderable?: boolean;
}

const TableColumnHeaderCell = ({
  children,
  className,
  column,
  numeric,
  orderable: columnOrderable,
  ...rest
}: TableColumnHeaderCellProps) => {
  const { active, asc, orderable, toggleOrder } = useTable();
  const sortable = !!orderable && columnOrderable !== false &&
    exists(column) && !!toggleOrder;
  const direction = sortable && active === column && exists(asc)
    ? asc ? 'ascending' : 'descending'
    : undefined;

  return (
    <th
      scope="col"
      data-slot="table-column-header-cell"
      data-numeric={numeric || undefined}
      aria-sort={sortable ? direction ?? 'none' : undefined}
      { ...rest }
      className={classNames(
        'j-table-column-header-cell',
        'h-10 px-4 align-middle whitespace-nowrap',
        'font-mono text-overline font-medium uppercase text-muted-foreground',
        numeric ? 'text-right' : 'text-left',
        className,
      )}
    >
      { sortable ? (
        <button
          type="button"
          data-slot="table-sort-button"
          data-state={direction ?? 'none'}
          onClick={() => toggleOrder(column)}
          className={classNames(
            'j-table-sort-button',
            'inline-flex cursor-pointer items-center gap-1 rounded-sm',
            'uppercase outline-none transition-colors hover:text-foreground',
            'focus-visible:ring-2 focus-visible:ring-ring',
            'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            numeric && 'flex-row-reverse',
          )}
        >
          { children }
          { direction === 'ascending' ? (
            <ArrowUp size={12} />
          ) : direction === 'descending' ? (
            <ArrowDown size={12} />
          ) : (
            <ArrowUpDown size={12} className="opacity-50" />
          ) }
        </button>
      ) : children }
    </th>
  );
};

TableColumnHeaderCell.displayName = 'Table.ColumnHeaderCell';

export default TableColumnHeaderCell;
