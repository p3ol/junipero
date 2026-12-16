import {
  type ComponentPropsWithRef,
  type ReactNode,
  useCallback,
  useMemo,
} from 'react';
import { classNames } from '@junipero/core';
import { useControllableState } from '@junipero/hooks';

import {
  type TableContextType,
  type TableOrder,
  TableContext,
} from './context';
import ColumnHeaderCell, {
  type TableColumnHeaderCellProps,
} from './ColumnHeaderCell';
import Header from './Header';
import Body from './Body';
import Row from './Row';

export declare interface TableColumnObject extends Omit<
  TableColumnHeaderCellProps,
  'id' | 'title' | 'children' | 'column'
> {
  id?: string | number;
  title?: ReactNode;
}

export declare interface TableRootProps
  extends ComponentPropsWithRef<'table'> {
  columns?: (string | TableColumnObject)[];
  defaultOrder?: TableOrder;
  order?: TableOrder;
  orderable?: boolean;
  onOrder?(order: TableOrder): void;
}

const TableRoot = ({
  children,
  className,
  columns,
  defaultOrder,
  order: orderProp,
  orderable,
  onOrder,
  ...rest
}: TableRootProps) => {
  const [order, setOrder] = useControllableState<TableOrder | undefined>({
    value: orderProp,
    defaultValue: defaultOrder,
    onChange: onOrder,
  });

  const toggleOrder = useCallback((column: string | number) => {
    setOrder(prev => ({
      column,
      asc: prev?.column !== column || prev.asc === null
        ? false
        : prev.asc === false ? true : null,
    }));
  }, [setOrder]);

  const context = useMemo<TableContextType>(() => ({
    active: order?.column,
    asc: order?.asc,
    orderable: orderable ?? !!onOrder,
    toggleOrder,
  }), [order, orderable, onOrder, toggleOrder]);

  return (
    <TableContext value={context}>
      <table
        data-slot="table"
        { ...rest }
        className={classNames(
          'j-table',
          'w-full caption-bottom border-collapse bg-card text-sm',
          'text-card-foreground',
          className,
        )}
      >
        { columns ? (
          <>
            <Header>
              <Row>
                { columns.map((column, i) => {
                  const { id, title, ...props } = typeof column === 'string'
                    ? { id: column, title: column }
                    : column;

                  return (
                    <ColumnHeaderCell
                      key={id ?? i}
                      column={id}
                      { ...props }
                    >
                      { title }
                    </ColumnHeaderCell>
                  );
                }) }
              </Row>
            </Header>
            <Body>{ children }</Body>
          </>
        ) : children }
      </table>
    </TableContext>
  );
};

TableRoot.displayName = 'Table.Root';

export default TableRoot;
