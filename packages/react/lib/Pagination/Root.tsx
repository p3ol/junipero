import { type ComponentPropsWithRef, useCallback, useMemo } from 'react';
import { classNames } from '@junipero/core';
import { useControllableState } from '@junipero/hooks';

import { type PaginationContextType, PaginationContext } from './context';

export declare interface PaginationRootProps
  extends ComponentPropsWithRef<'nav'> {
  defaultPage?: number;
  disabled?: boolean;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?(page: number): void;
}

const PaginationRoot = ({
  className,
  defaultPage = 1,
  disabled,
  page: pageProp,
  pageSize = 10,
  total = 0,
  onPageChange,
  ...rest
}: PaginationRootProps) => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const [page, setPageState] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });

  const setPage = useCallback((next: number) => {
    setPageState(Math.min(Math.max(1, next), pageCount));
  }, [setPageState, pageCount]);

  const context = useMemo<PaginationContextType>(() => ({
    page,
    pageCount,
    pageSize,
    total,
    disabled,
    setPage,
  }), [page, pageCount, pageSize, total, disabled, setPage]);

  return (
    <PaginationContext value={context}>
      <nav
        data-slot="pagination"
        data-disabled={disabled || undefined}
        { ...rest }
        className={classNames(
          'flex min-h-13 items-center justify-between gap-4 px-4 py-2.5',
          className,
        )}
      />
    </PaginationContext>
  );
};

PaginationRoot.displayName = 'Pagination.Root';

export default PaginationRoot;
