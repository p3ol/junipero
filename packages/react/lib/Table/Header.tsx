import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { TableSectionContext } from './context';

export declare interface TableHeaderProps
  extends ComponentPropsWithRef<'thead'> {}

const TableHeader = ({ className, ...rest }: TableHeaderProps) => (
  <TableSectionContext value="header">
    <thead
      data-slot="table-header"
      { ...rest }
      className={classNames('j-table-header', 'bg-muted', className)}
    />
  </TableSectionContext>
);

TableHeader.displayName = 'Table.Header';

export default TableHeader;
