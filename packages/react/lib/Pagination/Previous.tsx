import type { MouseEvent } from 'react';
import { classNames } from '@junipero/core';

import { usePagination } from './context';
import { ChevronLeft } from '../icons';
import IconButton, { type IconButtonProps } from '../IconButton';

export declare interface PaginationPreviousProps extends IconButtonProps {}

const PaginationPrevious = ({
  children,
  disabled,
  size = '1',
  variant = 'outline',
  onClick,
  className,
  ...rest
}: PaginationPreviousProps) => {
  const { page, disabled: disabledAll, setPage } = usePagination();

  return (
    <IconButton
      data-slot="pagination-previous"
      { ...rest }
      className={classNames('j-pagination-previous', className)}
      size={size}
      variant={variant}
      disabled={disabled ?? (disabledAll || page <= 1)}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);

        if (!e.defaultPrevented) {
          setPage(page - 1);
        }
      }}
    >
      { children ?? <ChevronLeft /> }
    </IconButton>
  );
};

PaginationPrevious.displayName = 'Pagination.Previous';

export default PaginationPrevious;
