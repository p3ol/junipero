import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface TableCellProps extends ComponentPropsWithRef<'td'> {
  numeric?: boolean;
}

const TableCell = ({ className, numeric, ...rest }: TableCellProps) => (
  <td
    data-slot="table-cell"
    data-numeric={numeric || undefined}
    { ...rest }
    className={classNames(
      'j-table-cell',
      'h-12 px-4 align-middle whitespace-nowrap',
      numeric ? 'text-right font-mono text-code tabular-nums' : 'text-sm',
      className,
    )}
  />
);

TableCell.displayName = 'Table.Cell';

export default TableCell;
