import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { TableSectionContext } from './context';

export declare interface TableBodyProps
  extends ComponentPropsWithRef<'tbody'> {}

const TableBody = ({
  className,
  ...rest
}: TableBodyProps) => (
  <TableSectionContext value="body">
    <tbody
      data-slot="table-body"
      { ...rest }
      className={classNames('j-table-body', className)}
    />
  </TableSectionContext>
);

TableBody.displayName = 'Table.Body';

export default TableBody;
