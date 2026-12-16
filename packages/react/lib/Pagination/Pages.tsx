import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { usePagination } from './context';
import { Ellipsis } from '../icons';
import Page from './Page';

export declare interface PaginationPagesProps
  extends ComponentPropsWithRef<'div'> {
  siblings?: number;
}

export const getPaginationRange = (
  page: number,
  pageCount: number,
  siblings = 1,
): (number | 'ellipsis')[] => {
  const range = (start: number, end: number) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);

  if (pageCount <= siblings * 2 + 5) {
    return range(1, pageCount);
  }

  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, pageCount);

  if (left <= 3) {
    return [...range(1, siblings * 2 + 3), 'ellipsis', pageCount];
  }

  if (right >= pageCount - 2) {
    return [1, 'ellipsis', ...range(pageCount - siblings * 2 - 2, pageCount)];
  }

  return [1, 'ellipsis', ...range(left, right), 'ellipsis', pageCount];
};

const PaginationPages = ({
  className,
  siblings = 1,
  ...rest
}: PaginationPagesProps) => {
  const { page, pageCount } = usePagination();

  return (
    <div
      data-slot="pagination-pages"
      { ...rest }
      className={classNames('j-pagination-pages', 'flex items-center gap-1', className)}
    >
      { getPaginationRange(page, pageCount, siblings).map((p, i) => (
        p === 'ellipsis' ? (
          <span
            key={`ellipsis-${i}`}
            aria-hidden="true"
            data-slot="pagination-ellipsis"
            className={classNames(
              'j-pagination-ellipsis',
              'flex size-7 items-center justify-center',
              'text-muted-foreground',
            )}
          >
            <Ellipsis />
          </span>
        ) : <Page key={p} page={p} />
      )) }
    </div>
  );
};

PaginationPages.displayName = 'Pagination.Pages';

export default PaginationPages;
