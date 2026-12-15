import type { MouseEvent } from 'react';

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
  ...rest
}: PaginationPreviousProps) => {
  const { page, disabled: disabledAll, setPage } = usePagination();

  return (
    <IconButton
      data-slot="pagination-previous"
      { ...rest }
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
