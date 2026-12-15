import type { MouseEvent } from 'react';

import { usePagination } from './context';
import { ChevronRight } from '../icons';
import IconButton, { type IconButtonProps } from '../IconButton';

export declare interface PaginationNextProps extends IconButtonProps {}

const PaginationNext = ({
  children,
  disabled,
  size = '1',
  variant = 'outline',
  onClick,
  ...rest
}: PaginationNextProps) => {
  const { page, pageCount, disabled: disabledAll, setPage } = usePagination();

  return (
    <IconButton
      data-slot="pagination-next"
      { ...rest }
      size={size}
      variant={variant}
      disabled={disabled ?? (disabledAll || page >= pageCount)}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);

        if (!e.defaultPrevented) {
          setPage(page + 1);
        }
      }}
    >
      { children ?? <ChevronRight /> }
    </IconButton>
  );
};

PaginationNext.displayName = 'Pagination.Next';

export default PaginationNext;
