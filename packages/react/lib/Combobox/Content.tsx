import type { ReactNode, Ref, RefObject } from 'react';
import { classNames } from '@junipero/core';
import {
  type PopoverPortalProps,
  Content,
  Portal,
} from '@radix-ui/react-popover';

import { Check } from '../icons';
import { getPopoverContentClassName } from '../Popover';
import { getSelectItemClassName } from '../Select/Item';
import { getSelectLabelClassName } from '../Select/Label';
import Spinner from '../Spinner';
import {
  type ComboboxEntry,
  type ComboboxOption,
  type ComboboxTitleFlags,
  isGroup,
} from './utils';

export declare interface ComboboxContentProps {
  anchorRef: RefObject<HTMLDivElement | null>;
  container?: PopoverPortalProps['container'];
  entries: ComboboxEntry[];
  hasMore: boolean;
  highlighted: number;
  listboxId: string;
  loading: boolean;
  loadingMoreLabel: ReactNode;
  loadMoreRef?: Ref<HTMLDivElement>;
  multiple: boolean;
  noMoreOptionsEnabled: boolean;
  noMoreOptionsLabel: ReactNode;
  noOptionsLabel: ReactNode;
  isSelected(option: ComboboxOption): boolean;
  parseTitle(option: ComboboxEntry, flags?: ComboboxTitleFlags): string;
  onHighlight(index: number): void;
  onSelect(option: ComboboxOption): void;
}

const ComboboxContent = ({
  anchorRef,
  container,
  entries,
  hasMore,
  highlighted,
  listboxId,
  loading,
  loadingMoreLabel,
  loadMoreRef,
  multiple,
  noMoreOptionsEnabled,
  noMoreOptionsLabel,
  noOptionsLabel,
  isSelected,
  parseTitle,
  onHighlight,
  onSelect,
}: ComboboxContentProps) => {
  let index = -1;

  const renderOption = (option: ComboboxOption) => {
    index++;

    const i = index;
    const selected = isSelected(option);

    return (
      <div
        key={i}
        id={`${listboxId}-${i}`}
        role="option"
        aria-selected={selected}
        data-slot="combobox-item"
        data-state={selected ? 'checked' : 'unchecked'}
        data-highlighted={i === highlighted ? '' : undefined}
        className={classNames('j-combobox-item', getSelectItemClassName())}
        onPointerMove={() => i !== highlighted && onHighlight(i)}
        onPointerLeave={() => onHighlight(-1)}
        onClick={() => onSelect(option)}
      >
        <span
          className="absolute left-2 flex size-4 items-center justify-center"
        >
          { selected && <Check /> }
        </span>
        <span className="min-w-0 flex-1 truncate">
          { parseTitle(option, { isOption: true }) }
        </span>
      </div>
    );
  };

  return (
    <Portal container={container}>
      <Content
        role="presentation"
        data-slot="combobox-content"
        align="start"
        sideOffset={6}
        className={classNames('j-combobox-content', getPopoverContentClassName(classNames(
          'flex max-h-72 w-(--radix-popover-trigger-width) flex-col',
          'overflow-y-auto p-1',
        )))}
        onOpenAutoFocus={e => e.preventDefault()}
        onCloseAutoFocus={e => e.preventDefault()}
        onInteractOutside={e => {
          if (anchorRef.current?.contains(e.target as Node)) {
            e.preventDefault();
          }
        }}
        onMouseDown={e => e.preventDefault()}
      >
        <div
          id={listboxId}
          role="listbox"
          aria-multiselectable={multiple || undefined}
          data-slot="combobox-listbox"
          className="j-combobox-listbox"
        >
          { entries.map((entry, n) => isGroup(entry) ? (
            <div
              key={`group-${n}`}
              role="group"
              aria-labelledby={`${listboxId}-group-${n}`}
              data-slot="combobox-group"
              className="j-combobox-group"
            >
              <div
                id={`${listboxId}-group-${n}`}
                data-slot="combobox-label"
                className={classNames('j-combobox-label', getSelectLabelClassName())}
              >
                { parseTitle(entry, { isGroup: true }) }
              </div>
              { entry.options?.map(renderOption) }
            </div>
          ) : renderOption(entry)) }
        </div>
        { entries.length === 0 && (
          <div
            data-slot="combobox-empty"
            className="j-combobox-empty px-2 py-1.5 text-sm text-muted-foreground"
          >
            { noOptionsLabel }
          </div>
        ) }
        { loadMoreRef && entries.length > 0 && (
          <div
            ref={loadMoreRef}
            data-slot="combobox-load-more"
            className="j-combobox-load-more min-h-px"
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
      </Content>
    </Portal>
  );
};

ComboboxContent.displayName = 'Combobox.Content';

export default ComboboxContent;
