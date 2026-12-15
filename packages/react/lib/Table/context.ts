import { createContext, use } from 'react';

export declare interface TableOrder {
  column: string | number;
  asc: boolean | null;
}

export declare interface TableContextType {
  active?: string | number;
  asc?: boolean | null;
  orderable?: boolean;
  toggleOrder?(column: string | number): void;
}

export declare type TableSection = 'header' | 'body' | 'footer';

export const TableContext = createContext<TableContextType>({});

export const TableSectionContext = createContext<TableSection>('body');

export const useTable = () => use(TableContext);

export const useTableSection = () => use(TableSectionContext);
