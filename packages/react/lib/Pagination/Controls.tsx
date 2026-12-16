import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface PaginationControlsProps
  extends ComponentPropsWithRef<'div'> {}

const PaginationControls = ({
  className,
  ...rest
}: PaginationControlsProps) => (
  <div
    data-slot="pagination-controls"
    { ...rest }
    className={classNames('j-pagination-controls', 'flex items-center gap-2', className)}
  />
);

PaginationControls.displayName = 'Pagination.Controls';

export default PaginationControls;
