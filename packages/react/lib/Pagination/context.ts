import { createContext, use, useCallback, useMemo } from 'react';
import { useControllableState } from '@junipero/hooks';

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

export declare interface PaginationStateProps {
  defaultPage?: number;
  disabled?: boolean;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?(page: number): void;
}

export const usePaginationState = ({
  defaultPage = 1,
  disabled,
  page: pageProp,
  pageSize = 10,
  total = 0,
  onPageChange,
}: PaginationStateProps): PaginationContextType => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const [page, setPageState] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });

  const setPage = useCallback((next: number) => {
    setPageState(Math.min(Math.max(1, next), pageCount));
  }, [setPageState, pageCount]);

  return useMemo(() => ({
    page,
    pageCount,
    pageSize,
    total,
    disabled,
    setPage,
  }), [page, pageCount, pageSize, total, disabled, setPage]);
};
