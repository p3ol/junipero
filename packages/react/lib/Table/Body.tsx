import type { ComponentPropsWithRef } from 'react';

import { TableSectionContext } from './context';

export declare interface TableBodyProps
  extends ComponentPropsWithRef<'tbody'> {}

const TableBody = (props: TableBodyProps) => (
  <TableSectionContext value="body">
    <tbody data-slot="table-body" { ...props } />
  </TableSectionContext>
);

TableBody.displayName = 'Table.Body';

export default TableBody;
