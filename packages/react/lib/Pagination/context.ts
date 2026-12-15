import { createContext, use } from 'react';

export declare interface PaginationContextType {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  disabled?: boolean;
  setPage(page: number): void;
}

export const PaginationContext = createContext<PaginationContextType>({
  page: 1,
  pageCount: 1,
  pageSize: 10,
  total: 0,
  setPage: () => {},
});

export const usePagination = () => use(PaginationContext);
