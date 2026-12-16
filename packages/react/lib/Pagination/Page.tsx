import type { MouseEvent } from 'react';
import { classNames } from '@junipero/core';

import { usePagination } from './context';
import Button, { type ButtonProps } from '../Button';

export declare interface PaginationPageProps extends ButtonProps {
  page: number;
}

const PaginationPage = ({
  children,
  disabled,
  page,
  size = '1',
  onClick,
  className,
  ...rest
}: PaginationPageProps) => {
  const {
    page: current,
    disabled: disabledAll,
    setPage,
  } = usePagination();
  const active = page === current;

  return (
    <Button
      data-slot="pagination-page"
      data-state={active ? 'active' : 'inactive'}
      aria-current={active ? 'page' : undefined}
      variant={active ? 'outline' : 'ghost'}
      { ...rest }
      className={classNames('j-pagination-page', className)}
      icon
      size={size}
      disabled={disabled ?? disabledAll}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);

        if (!e.defaultPrevented) {
          setPage(page);
        }
      }}
    >
      { children ?? page }
    </Button>
  );
};

PaginationPage.displayName = 'Pagination.Page';

export default PaginationPage;
