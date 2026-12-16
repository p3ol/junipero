import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { TableSectionContext } from './context';

export declare interface TableFooterProps
  extends ComponentPropsWithRef<'tfoot'> {}

const TableFooter = ({ className, ...rest }: TableFooterProps) => (
  <TableSectionContext value="footer">
    <tfoot
      data-slot="table-footer"
      { ...rest }
      className={classNames('j-table-footer', 'bg-muted font-medium', className)}
    />
  </TableSectionContext>
);

TableFooter.displayName = 'Table.Footer';

export default TableFooter;
