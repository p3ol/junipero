import {
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  Fragment,
  useRef,
  useState,
} from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';

import { type FieldStateProps, useFieldState } from '../Field/context';

export declare interface CodeFieldProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onBlur' | 'onChange' | 'onFocus' | 'onPaste'
>, FieldStateProps<string> {
  autoFocus?: boolean;
  length?: number;
  name?: string;
  separator?: boolean | number;
  onBlur?(e: FocusEvent<HTMLInputElement>): void;
  onFocus?(e: FocusEvent<HTMLInputElement>): void;
  onPaste?(e: ClipboardEvent<HTMLInputElement>): void;
}

const CodeField = ({
  autoFocus,
  className,
  defaultValue = '',
  disabled,
  id,
  invalid,
  length = 6,
  name,
  ref,
  required,
  separator,
  value: valueProp,
  onBlur,
  onFocus,
  onPaste,
  onValidate,
  onValueChange,
  ...rest
}: CodeFieldProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, rootRef);
  const inputRef = useRef<HTMLInputElement>(null);
  const cellsRef = useRef<HTMLInputElement[]>([]);
  const field = useFieldState<string>({
    defaultValue,
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate,
    onValueChange,
  }, inputRef);
  const value = field.value ?? '';
  const [localCells, setLocalCells] = useState<string[]>([]);
  const cells = localCells.join('') === value
    ? localCells
    : value.split('').slice(0, length);
  const separatorIndex = separator === true
    ? Math.floor(length / 2)
    : separator || -1;

  const focusCell = (index: number) => {
    cellsRef.current[Math.max(0, Math.min(length - 1, index))]?.focus();
  };

  const fill = (index: number, text: string) => {
    const next = Array.from({ length }, (_, i) => cells[i] ?? '');
    const chars = text.split('');

    if (!chars.length) {
      next[index] = '';
    }

    chars.forEach((char, i) => {
      if (index + i < length) {
        next[index + i] = char;
      }
    });

    setLocalCells(next);
    field.setValue(next.join(''));

    return chars.length;
  };

  const onChange_ = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    if (field.disabled) {
      return;
    }

    const filled = fill(index, e.target.value);

    if (filled) {
      focusCell(index + filled);
    }
  };

  const onKeyDown_ = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (field.disabled) {
      return;
    }

    switch (e.key) {
      case 'Backspace':
        if (cells[index] || index === 0) {
          return;
        }

        e.preventDefault();
        fill(index - 1, '');
        focusCell(index - 1);
        break;

      case 'ArrowLeft':
        e.preventDefault();
        focusCell(index - 1);
        break;

      case 'ArrowRight':
        e.preventDefault();
        focusCell(index + 1);
        break;
    }
  };

  const onPaste_ = (index: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    if (field.disabled) {
      return;
    }

    const text = e.clipboardData.getData('text/plain').replace(/\s/g, '');
    const start = text.length >= length ? 0 : index;
    const filled = fill(start, text.slice(0, length - start));

    focusCell(start + filled);
    onPaste?.(e);
  };

  const onFocus_ = (e: FocusEvent<HTMLInputElement>) => {
    e.target.select();
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLInputElement>) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node)) {
      field.setFocused(false);
    }

    onBlur?.(e);
  };

  return (
    <div
      role="group"
      data-slot="code-field"
      data-invalid={field.controlProps['data-invalid']}
      data-disabled={field.controlProps['data-disabled']}
      { ...rest }
      ref={mergedRef}
      className={classNames('j-code-field', 'flex items-center gap-2', className)}
    >
      { Array.from({ length }).map((_, index) => (
        <Fragment key={index}>
          { index === separatorIndex && (
            <div
              aria-hidden="true"
              data-slot="code-field-separator"
              className="j-code-field-separator h-0.5 w-2 shrink-0 rounded-full bg-muted-foreground"
            />
          ) }
          <input
            { ...field.controlProps }
            id={index === 0 ? field.controlProps.id : undefined}
            ref={el => { cellsRef.current[index] = el; }}
            data-slot="code-field-cell"
            data-filled={cells[index] ? '' : undefined}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoFocus={index === 0 && autoFocus}
            maxLength={1}
            value={cells[index] ?? ''}
            className={classNames(
              'j-code-field-cell',
              'h-11 w-10 shrink-0 rounded-md border border-input',
              'bg-background bg-clip-padding text-center font-mono text-xl',
              'tracking-[-0.2px] text-foreground caret-foreground',
              'transition-colors',
              'focus:outline-2 focus:-outline-offset-1 focus:outline-ring',
              'aria-[invalid=true]:outline-danger',
              'data-[invalid]:border-danger',
              'disabled:cursor-not-allowed disabled:border-border',
              'disabled:bg-muted disabled:opacity-50',
            )}
            onChange={onChange_.bind(null, index)}
            onKeyDown={onKeyDown_.bind(null, index)}
            onPaste={onPaste_.bind(null, index)}
            onFocus={onFocus_}
            onBlur={onBlur_}
          />
        </Fragment>
      )) }
      <input
        ref={inputRef}
        type="hidden"
        name={name}
        value={value}
        disabled={field.disabled}
      />
    </div>
  );
};

CodeField.displayName = 'CodeField';

export default CodeField;
