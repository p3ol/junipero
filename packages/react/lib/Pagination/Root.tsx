import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import {
  type PaginationStateProps,
  PaginationContext,
  usePaginationState,
} from './context';

export declare interface PaginationRootProps
  extends ComponentPropsWithRef<'nav'>, PaginationStateProps {}

const PaginationRoot = ({
  className,
  defaultPage,
  disabled,
  page,
  pageSize,
  total,
  onPageChange,
  ...rest
}: PaginationRootProps) => {
  const context = usePaginationState({
    defaultPage,
    disabled,
    page,
    pageSize,
    total,
    onPageChange,
  });

  return (
    <PaginationContext value={context}>
      <nav
        data-slot="pagination"
        data-disabled={disabled || undefined}
        { ...rest }
        className={classNames(
          'j-pagination',
          'flex min-h-13 items-center justify-between gap-4 px-4 py-2.5',
          className,
        )}
      />
    </PaginationContext>
  );
};

PaginationRoot.displayName = 'Pagination.Root';

export default PaginationRoot;
