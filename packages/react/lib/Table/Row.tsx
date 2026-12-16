import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '@junipero/core';

import { useTableSection } from './context';
import Cell from './Cell';

export declare interface TableRowProps extends ComponentPropsWithRef<'tr'> {
  item?: ReactNode[];
  selected?: boolean;
}

const TableRow = ({
  children,
  className,
  item,
  selected,
  ...rest
}: TableRowProps) => {
  const section = useTableSection();

  return (
    <tr
      data-slot="table-row"
      data-state={selected ? 'selected' : undefined}
      { ...rest }
      className={classNames(
        'j-table-row',
        'border-b border-border transition-colors',
        section === 'body' &&
          'hover:bg-accent data-[state=selected]:bg-muted',
        className,
      )}
    >
      { item ? item.map((it, i) => <Cell key={i}>{ it }</Cell>) : children }
    </tr>
  );
};

TableRow.displayName = 'Table.Row';

export default TableRow;
