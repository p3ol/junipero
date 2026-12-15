import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useState,
} from 'react';
import { classNames } from '@junipero/core';
import {
  type SelectPortalProps,
  Content,
  Portal,
  Viewport,
} from '@radix-ui/react-select';

import { getPopoverContentClassName } from '../Popover';
import Spinner from '../Spinner';
import { useSelect } from './context';
import ScrollUpButton from './ScrollUpButton';
import ScrollDownButton from './ScrollDownButton';

export declare interface SelectContentProps
  extends ComponentPropsWithRef<typeof Content> {
  container?: SelectPortalProps['container'];
  hasMore?: boolean;
  loadingMoreLabel?: ReactNode;
  noMoreOptionsEnabled?: boolean;
  noMoreOptionsLabel?: ReactNode;
  onLoadMore?(page: number): Promise<void> | void;
}

const SelectContent = ({
  children,
  className,
  container,
  hasMore = true,
  loadingMoreLabel = 'Loading more options…',
  noMoreOptionsEnabled = false,
  noMoreOptionsLabel = 'No more options',
  position = 'popper',
  sideOffset = 6,
  onLoadMore,
  ...rest
}: SelectContentProps) => {
  const select = useSelect();
  const [loadMoreNode, setLoadMoreNode] = useState<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const page = select?.page ?? 1;

  useEffect(() => {
    if (
      !onLoadMore ||
      !loadMoreNode ||
      loading ||
      !hasMore ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        return;
      }

      observer.disconnect();
      select?.setPage(page + 1);
      setLoading(true);
      Promise.resolve(onLoadMore(page + 1))
        .finally(() => setLoading(false));
    }, { root: loadMoreNode.parentElement });

    observer.observe(loadMoreNode);

    return () => observer.disconnect();
  }, [onLoadMore, loadMoreNode, loading, hasMore, page, select]);

  return (
    <Portal container={container}>
      <Content
        data-slot="select-content"
        position={position}
        sideOffset={position === 'popper' ? sideOffset : undefined}
        { ...rest }
        className={getPopoverContentClassName(classNames(
          'relative flex flex-col overflow-hidden',
          position === 'popper' &&
            'w-(--radix-select-trigger-width) ' +
            'max-h-(--radix-select-content-available-height)',
          className,
        ))}
      >
        <ScrollUpButton />
        <Viewport data-slot="select-viewport" className="p-1">
          { children }
          { onLoadMore && (
            <div
              ref={setLoadMoreNode}
              data-slot="select-load-more"
              aria-live="polite"
              className="min-h-px"
            >
              { loading ? (
                <div
                  className={classNames(
                    'flex h-8 items-center gap-2 px-2 text-sm',
                    'text-muted-foreground',
                  )}
                >
                  <Spinner />
                  { loadingMoreLabel }
                </div>
              ) : !hasMore && noMoreOptionsEnabled && (
                <div
                  className={classNames(
                    'flex h-8 items-center px-2 text-sm',
                    'text-muted-foreground',
                  )}
                >
                  { noMoreOptionsLabel }
                </div>
              ) }
            </div>
          ) }
        </Viewport>
        <ScrollDownButton />
      </Content>
    </Portal>
  );
};

SelectContent.displayName = 'Select.Content';

export default SelectContent;
