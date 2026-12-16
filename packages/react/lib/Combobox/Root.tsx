import {
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { classNames, exists } from '@junipero/core';
import { useControllableState, useMergedRefs } from '@junipero/hooks';
import {
  type PopoverPortalProps,
  Anchor,
  Root as PopoverRoot,
} from '@radix-ui/react-popover';

import {
  type ControlSize,
  controlTextClassName,
  getControlSizeClassName,
} from '../Button';
import { type FieldStateProps, useFieldState } from '../Field/context';
import { ChevronDown, ChevronUp, X } from '../icons';
import Spinner from '../Spinner';
import Tag from '../Tag';
import Content from './Content';
import {
  type ComboboxEntry,
  type ComboboxOption,
  type ComboboxTitleFlags,
  type ComboboxValidateFlags,
  type ComboboxValue,
  defaultComboboxValidate,
  defaultParseTitle,
  defaultParseValue,
  flattenEntries,
  isGroup,
} from './utils';

export declare interface ComboboxRootProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'size' | 'onChange'
>, Omit<FieldStateProps<ComboboxValue | ComboboxValue[]>, 'onValidate'> {
  allowArbitraryItems?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  container?: PopoverPortalProps['container'];
  defaultOpen?: boolean;
  hasMore?: boolean;
  loadingMoreLabel?: ReactNode;
  multiple?: boolean;
  noMoreOptionsEnabled?: boolean;
  noMoreOptionsLabel?: ReactNode;
  noOptionsEnabled?: boolean;
  noOptionsLabel?: ReactNode;
  open?: boolean;
  options?: ComboboxEntry[];
  searchable?: boolean;
  searchMinCharacters?: number;
  searchThreshold?: number;
  size?: ControlSize;
  toggleClick?: boolean;
  onChange?(event: ChangeEvent<HTMLInputElement>): void;
  onLoadMore?(page: number): Promise<void> | void;
  onOpenChange?(open: boolean): void;
  onSearch?(search: string): Promise<ComboboxEntry[]> | ComboboxEntry[];
  onValidate?(
    value: ComboboxValue | ComboboxValue[],
    flags: ComboboxValidateFlags,
  ): boolean;
  parseTitle?(option: ComboboxEntry, flags?: ComboboxTitleFlags): string;
  parseValue?(option: ComboboxEntry): ComboboxValue;
  renderValue?(option: ComboboxOption): ReactNode;
}

const ComboboxRoot = ({
  allowArbitraryItems = false,
  autoFocus,
  children,
  className,
  clearable = true,
  clearLabel = 'Clear',
  container,
  defaultOpen,
  defaultValue,
  disabled,
  hasMore = true,
  id,
  invalid,
  loadingMoreLabel = 'Loading more options…',
  multiple = false,
  name,
  noMoreOptionsEnabled = true,
  noMoreOptionsLabel = 'No more options',
  noOptionsEnabled = true,
  noOptionsLabel = 'No options',
  open: openProp,
  options = [],
  placeholder,
  ref,
  required,
  searchable = true,
  searchMinCharacters = 2,
  searchThreshold = 400,
  size,
  style,
  toggleClick,
  value: valueProp,
  onBlur,
  onChange,
  onFocus,
  onKeyDown,
  onLoadMore,
  onOpenChange,
  onSearch,
  onValidate = defaultComboboxValidate,
  onValueChange,
  parseTitle = defaultParseTitle,
  parseValue = defaultParseValue,
  renderValue,
  ...rest
}: ComboboxRootProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const searchRequestRef = useRef(0);
  const typeaheadRef = useRef<{
    search: string;
    timeout?: ReturnType<typeof setTimeout>;
  }>({ search: '' });
  const mergedRef = useMergedRefs(ref, inputRef);
  const listboxId = useId();
  const [search, setSearch] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<ComboboxEntry[]>(null);
  const [searching, setSearching] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [selectedTag, setSelectedTag] = useState(-1);
  const [knownOptions, setKnownOptions] = useState<ComboboxOption[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadMoreNode, setLoadMoreNode] = useState<HTMLDivElement>(null);
  const [open, setOpenState] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen ?? (!!autoFocus && !multiple),
    onChange: onOpenChange,
  });
  const field = useFieldState<ComboboxValue | ComboboxValue[]>({
    defaultValue: defaultValue ?? (multiple ? [] : null),
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate: (v, flags) => onValidate(v, { ...flags, multiple }),
    onValueChange,
  }, inputRef);

  const values = ([] as ComboboxValue[])
    .concat(field.value ?? [])
    .filter(v => exists(v) && v !== '');
  const matches = (o: ComboboxOption, v: ComboboxValue) =>
    o === v || parseValue(o) === v;
  const isSelected = (o: ComboboxOption) => values.some(v => matches(o, v));
  const selected = values.map(v => flattenEntries(options)
    .concat(flattenEntries(searchResults ?? []), knownOptions)
    .find(o => matches(o, v)) ?? v);
  const query = searchable && !onSearch && search ? search.toLowerCase() : '';
  const isVisible = (o: ComboboxOption) => (!multiple || !isSelected(o)) && (
    !query || [parseTitle(o, { isOption: true }), parseValue(o)].some(t => (
      ['string', 'number'].includes(typeof t) &&
      String(t).toLowerCase().includes(query)
    ))
  );
  const entries = (searchResults ?? options)
    .map(o => isGroup(o)
      ? { ...o, options: (o.options ?? []).filter(isVisible) }
      : o)
    .filter(o => isGroup(o) ? o.options?.length > 0 : isVisible(o));
  const items = flattenEntries(entries);
  const hasValue = values.length > 0;
  const expanded = open && (items.length > 0 || noOptionsEnabled);

  useEffect(() => {
    if (!onSearch || search === null || search.length < searchMinCharacters) {
      return;
    }

    const request = ++searchRequestRef.current;
    const timeout = setTimeout(async () => {
      setSearching(true);

      try {
        const results = await onSearch(search);

        if (request === searchRequestRef.current) {
          setSearchResults(results ?? []);
        }
      } finally {
        if (request === searchRequestRef.current) {
          setSearching(false);
        }
      }
    }, searchThreshold);

    return () => clearTimeout(timeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps,@eslint-react/exhaustive-deps
  }, [search]);

  useEffect(() => {
    if (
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
      setPage(page + 1);
      setLoading(true);
      Promise.resolve(onLoadMore?.(page + 1))
        .finally(() => setLoading(false));
    });

    observer.observe(loadMoreNode);

    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps,@eslint-react/exhaustive-deps
  }, [loadMoreNode, loading, hasMore, page]);

  useEffect(() => {
    if (open && highlighted >= 0) {
      inputRef.current?.ownerDocument
        .getElementById(`${listboxId}-${highlighted}`)
        ?.scrollIntoView({ block: 'nearest' });
    }
  }, [open, highlighted, listboxId]);

  const setOpen = (next: boolean) => {
    if (next && field.disabled) {
      return;
    }

    setOpenState(next);

    if (!next) {
      setHighlighted(-1);
    }
  };

  const highlight = (index: number) => {
    setHighlighted(items.length
      ? Math.max(0, Math.min(index, items.length - 1))
      : -1);
  };

  const resetSearch = () => {
    searchRequestRef.current++;
    setSearch(null);
    setSearchResults(null);
    setSearching(false);
  };

  const select = (option: ComboboxOption) => {
    if (field.disabled) {
      return;
    }

    const value = parseValue(option);

    resetSearch();
    setSelectedTag(-1);
    setHighlighted(-1);

    if (!multiple) {
      setOpen(false);
    }

    if (multiple && values.includes(value)) {
      return;
    }

    if (option !== value) {
      setKnownOptions(k => k.concat(option));
    }

    field.setValue(multiple ? [...values, value] : value);
  };

  const remove = (index: number) => {
    if (field.disabled) {
      return;
    }

    setSelectedTag(-1);
    field.setValue(values.filter((_, i) => i !== index));
  };

  const clear = () => {
    resetSearch();
    setSelectedTag(-1);
    field.setValue(multiple ? [] : null);
    inputRef.current?.focus();
  };

  const typeahead = (key: string) => {
    const state = typeaheadRef.current;

    clearTimeout(state.timeout);
    state.search += key.toLowerCase();
    state.timeout = setTimeout(() => {
      state.search = '';
    }, 1000);

    const index = items.findIndex(o => parseTitle(o, { isOption: true })
      ?.toLowerCase().startsWith(state.search));

    if (index >= 0) {
      setOpen(true);
      setHighlighted(index);
    }
  };

  const onChange_ = (e: ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);

    if (!searchable || field.disabled) {
      return;
    }

    const next = e.target.value;

    setSearch(next);
    setSelectedTag(-1);
    setHighlighted(!onSearch && !allowArbitraryItems && next ? 0 : -1);

    if (onSearch && next.length < searchMinCharacters) {
      searchRequestRef.current++;
      setSearchResults(null);
      setSearching(false);
    }

    setOpen(true);
  };

  const onFocus_ = (e: FocusEvent<HTMLInputElement>) => {
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLInputElement>) => {
    field.setFocused(false);
    setSelectedTag(-1);
    setOpen(false);

    if (allowArbitraryItems && search) {
      select(search);
    } else {
      resetSearch();
    }

    onBlur?.(e);
  };

  const onKeyDown_ = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);

    if (e.defaultPrevented || field.disabled) {
      return;
    }

    const selectedIndex = multiple ? -1 : items.findIndex(isSelected);

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();

        if (open) {
          highlight(highlighted + 1);
        } else {
          setOpen(true);
          highlight(Math.max(selectedIndex, 0));
        }

        break;
      case 'ArrowUp':
        e.preventDefault();

        if (open && highlighted >= 0) {
          highlight(highlighted - 1);
        } else {
          setOpen(true);
          highlight(selectedIndex >= 0 ? selectedIndex : items.length - 1);
        }

        break;
      case 'Home':
      case 'End':
        if (open && items.length) {
          e.preventDefault();
          highlight(e.key === 'Home' ? 0 : items.length - 1);
        }

        break;
      case 'Enter':
        e.preventDefault();

        if (open && items[highlighted] !== undefined) {
          select(items[highlighted]);
        } else if (allowArbitraryItems && search) {
          select(search);
        } else {
          setOpen(!open);
        }

        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          setOpen(false);
        }

        resetSearch();
        break;
      case 'Backspace':
        if (!multiple || search) {
          break;
        }

        if (selectedTag >= 0) {
          remove(selectedTag);
        } else if (hasValue) {
          setSelectedTag(values.length - 1);
        }

        break;
      case 'ArrowLeft':
        if (!multiple || search) {
          break;
        }

        if (selectedTag > 0) {
          setSelectedTag(selectedTag - 1);
        } else if (selectedTag === -1 && hasValue) {
          setSelectedTag(values.length - 1);
        }

        break;
      case 'ArrowRight':
        if (!multiple || search || selectedTag === -1) {
          break;
        }

        setSelectedTag(selectedTag < values.length - 1 ? selectedTag + 1 : -1);
        break;
      default:
        if (
          !searchable &&
          e.key.length === 1 &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey
        ) {
          typeahead(e.key);
        }
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('input, button, a')) {
      return;
    }

    e.preventDefault();
    inputRef.current?.focus();
  };

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (field.disabled || (e.target as HTMLElement).closest('button')) {
      return;
    }

    inputRef.current?.focus();
    setOpen((toggleClick ?? !searchable) ? !open : true);
  };

  return (
    <PopoverRoot open={expanded} onOpenChange={setOpen}>
      <Anchor asChild>
        <div
          ref={anchorRef}
          data-slot="combobox"
          data-state={expanded ? 'open' : 'closed'}
          data-invalid={field.controlProps['data-invalid']}
          data-disabled={field.controlProps['data-disabled']}
          data-multiple={multiple ? '' : undefined}
          style={style}
          className={classNames(
            'j-combobox',
            'relative flex items-center gap-2',
            'min-h-(--control-height)',
            multiple
              ? 'py-[calc((var(--control-height)-26px)/2)] ' +
                'pl-[calc((var(--control-height)-26px)/2)] ' +
                'pr-(--control-input-padding-x)'
              : 'px-(--control-input-padding-x) py-0.5',
            'rounded-md border border-input bg-background bg-clip-padding',
            controlTextClassName,
            'transition-colors',
            searchable ? 'cursor-text' : 'cursor-pointer',
            'focus-within:outline-2 focus-within:-outline-offset-1',
            'focus-within:outline-ring data-[invalid]:outline-danger',
            'data-[state=open]:outline-2 data-[state=open]:-outline-offset-1',
            'data-[state=open]:outline-ring',
            'data-[invalid]:border-danger',
            'data-[disabled]:cursor-not-allowed data-[disabled]:border-border',
            'data-[disabled]:bg-muted data-[disabled]:opacity-50',
            getControlSizeClassName(size),
            className,
          )}
          onPointerDown={onPointerDown}
          onClick={onClick}
        >
          <div
            data-slot="combobox-values"
            className={classNames(
              'j-combobox-values',
              'relative flex min-w-0 flex-1 flex-wrap items-center',
              'gap-1',
            )}
          >
            { multiple && selected.map((option, i) => (
              <Tag
                key={i}
                data-selected={i === selectedTag ? '' : undefined}
                className="data-[selected]:border-foreground"
                onRemove={field.disabled ? undefined : () => remove(i)}
              >
                { parseTitle(option, { isTag: true }) }
              </Tag>
            )) }
            { !multiple && hasValue && !search && (
              <span
                data-slot="combobox-value"
                className={classNames(
                  'j-combobox-value',
                  'pointer-events-none absolute inset-x-0 top-1/2',
                  '-translate-y-1/2 truncate text-foreground',
                )}
              >
                { renderValue
                  ? renderValue(selected[0])
                  : parseTitle(selected[0], { isValue: true }) }
              </span>
            ) }
            <input
              autoComplete="off"
              { ...rest }
              { ...field.controlProps }
              ref={mergedRef}
              type="text"
              role="combobox"
              aria-autocomplete={searchable ? 'list' : 'none'}
              aria-controls={expanded ? listboxId : undefined}
              aria-expanded={expanded}
              aria-haspopup="listbox"
              aria-activedescendant={
                expanded && items[highlighted] !== undefined
                  ? `${listboxId}-${highlighted}`
                  : undefined
              }
              autoFocus={autoFocus}
              readOnly={!searchable}
              value={search ?? ''}
              placeholder={hasValue ? undefined : placeholder}
              className={classNames(
                'h-6 min-w-16 flex-1 bg-transparent text-foreground',
                multiple && 'px-2',
                'outline-none placeholder:text-muted-foreground',
                'disabled:cursor-not-allowed',
                !searchable && 'cursor-pointer caret-transparent',
              )}
              onChange={onChange_}
              onFocus={onFocus_}
              onBlur={onBlur_}
              onKeyDown={onKeyDown_}
            />
          </div>
          { children }
          <div
            data-slot="combobox-icons"
            className="j-combobox-icons flex shrink-0 items-center gap-1 text-muted-foreground"
          >
            { searching && <Spinner /> }
            { clearable && !field.disabled && (hasValue || !!search) && (
              <button
                type="button"
                aria-label={clearLabel}
                data-slot="combobox-clear"
                className={classNames(
                  'j-combobox-clear',
                  'inline-flex size-4 cursor-pointer items-center',
                  'justify-center rounded-sm outline-none',
                  'hover:text-foreground focus-visible:ring-2',
                  'focus-visible:ring-ring',
                )}
                onMouseDown={e => e.preventDefault()}
                onClick={clear}
              >
                <X />
              </button>
            ) }
            { (!allowArbitraryItems || options.length > 0) && (
              expanded ? <ChevronUp /> : <ChevronDown />
            ) }
          </div>
          { name && values.map((v, i) => (
            <input
              key={i}
              type="hidden"
              name={name}
              value={typeof v === 'object' ? JSON.stringify(v) : String(v)}
            />
          )) }
        </div>
      </Anchor>
      <Content
        anchorRef={anchorRef}
        container={container}
        entries={entries}
        hasMore={hasMore}
        highlighted={highlighted}
        listboxId={listboxId}
        loading={loading}
        loadingMoreLabel={loadingMoreLabel}
        loadMoreRef={onLoadMore ? setLoadMoreNode : undefined}
        multiple={multiple}
        noMoreOptionsEnabled={noMoreOptionsEnabled}
        noMoreOptionsLabel={noMoreOptionsLabel}
        noOptionsLabel={noOptionsLabel}
        isSelected={isSelected}
        parseTitle={parseTitle}
        onHighlight={setHighlighted}
        onSelect={select}
      />
    </PopoverRoot>
  );
};

ComboboxRoot.displayName = 'Combobox.Root';

export default ComboboxRoot;
