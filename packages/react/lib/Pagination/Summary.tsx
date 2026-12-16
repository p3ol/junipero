import type { ComponentPropsWithRef, ReactNode } from 'react';
import { classNames } from '@junipero/core';

import { usePagination } from './context';

export declare interface PaginationSummaryInfo {
  from: number;
  to: number;
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
}

export declare interface PaginationSummaryProps
  extends Omit<ComponentPropsWithRef<'p'>, 'children'> {
  children?: ReactNode | ((info: PaginationSummaryInfo) => ReactNode);
}

const PaginationSummary = ({
  children,
  className,
  ...rest
}: PaginationSummaryProps) => {
  const { page, pageCount, pageSize, total } = usePagination();

  return (
    <p
      data-slot="pagination-summary"
      aria-live="polite"
      { ...rest }
      className={classNames('j-pagination-summary', 'text-small text-muted-foreground', className)}
    >
      { typeof children === 'function'
        ? children({
          from: total > 0 ? (page - 1) * pageSize + 1 : 0,
          to: Math.min(page * pageSize, total),
          page,
          pageCount,
          pageSize,
          total,
        })
        : children }
    </p>
  );
};

PaginationSummary.displayName = 'Pagination.Summary';

export default PaginationSummary;
