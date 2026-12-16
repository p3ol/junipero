import {
  type ComponentPropsWithRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';

import {
  PaginationContext,
  usePaginationState,
} from '../Pagination/context';
import PaginationControls from '../Pagination/Controls';
import PaginationNext from '../Pagination/Next';
import PaginationPrevious from '../Pagination/Previous';
import PaginationSummary, {
  type PaginationSummaryProps,
} from '../Pagination/Summary';
import Spinner from '../Spinner';
import { useSelect } from './context';

export declare interface SelectPaginationProps
  extends ComponentPropsWithRef<'div'> {
  defaultPage?: number;
  disabled?: boolean;
  nextLabel?: string;
  page?: number;
  pageSize?: number;
  previousLabel?: string;
  summary?: PaginationSummaryProps['children'];
  total?: number;
  onPageChange?(page: number): Promise<void> | void;
}

const SelectPagination = ({
  children,
  className,
  defaultPage,
  disabled,
  nextLabel = 'Next page',
  page: pageProp,
  pageSize,
  previousLabel = 'Previous page',
  ref,
  summary,
  total,
  onPageChange,
  ...rest
}: SelectPaginationProps) => {
  const select = useSelect();
  const innerRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, innerRef);
  const [loading, setLoading] = useState(false);
  const pagination = usePaginationState({
    defaultPage: defaultPage ?? select?.page,
    disabled: disabled || loading,
    page: pageProp,
    pageSize,
    total,
    onPageChange: next => {
      select?.setPage(next);
      const result = onPageChange?.(next);

      if (result) {
        setLoading(true);
        Promise.resolve(result).finally(() => setLoading(false));
      }
    },
  });

  useEffect(() => {
    const content = innerRef.current
      ?.closest<HTMLElement>('[data-slot="select-content"]');

    if (!content) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        pagination.disabled ||
        (e.key !== 'PageDown' && e.key !== 'PageUp')
      ) {
        return;
      }

      e.preventDefault();
      pagination.setPage(pagination.page + (e.key === 'PageDown' ? 1 : -1));
    };

    content.addEventListener('keydown', onKeyDown);

    return () => content.removeEventListener('keydown', onKeyDown);
  }, [pagination]);

  return (
    <PaginationContext value={pagination}>
      <div
        data-slot="select-pagination"
        data-loading={loading || undefined}
        { ...rest }
        ref={mergedRef}
        className={classNames(
          'j-select-pagination',
          'flex items-center justify-between gap-2 border-t border-border',
          'py-1 pr-1 pl-3',
          className,
        )}
      >
        { children ?? (
          <>
            <span className="flex min-w-0 items-center gap-2">
              { loading && <Spinner size={14} /> }
              <PaginationSummary>
                { summary ?? (({ page, pageCount }) =>
                  `Page ${page} of ${pageCount}`) }
              </PaginationSummary>
            </span>
            <PaginationControls>
              <PaginationPrevious variant="ghost" aria-label={previousLabel} />
              <PaginationNext variant="ghost" aria-label={nextLabel} />
            </PaginationControls>
          </>
        ) }
      </div>
    </PaginationContext>
  );
};

SelectPagination.displayName = 'Select.Pagination';

export default SelectPagination;
