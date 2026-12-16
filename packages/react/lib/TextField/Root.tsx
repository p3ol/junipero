import {
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type PointerEvent,
  type WheelEvent,
  useRef,
} from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';

import {
  type ControlSize,
  controlTextClassName,
  getControlSizeClassName,
} from '../Button';
import { type FieldStateProps, useFieldState } from '../Field/context';

export declare type TextFieldValue = string | number;

export declare interface TextFieldRootProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'size'
>, FieldStateProps<TextFieldValue> {
  size?: ControlSize;
}

const parseNumber = (value: string) => {
  const normalized = value.replace(',', '.');
  const parsed = parseFloat(normalized);

  return isNaN(parsed) ? normalized : parsed;
};

const TextFieldRoot = ({
  children,
  className,
  defaultValue = '',
  disabled,
  id,
  invalid,
  ref,
  required,
  size,
  style,
  type = 'text',
  value: valueProp,
  onBlur,
  onChange,
  onFocus,
  onValidate,
  onValueChange,
  onWheel,
  ...rest
}: TextFieldRootProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(ref, inputRef);
  const field = useFieldState<TextFieldValue>({
    defaultValue,
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate,
    onValueChange,
  }, inputRef);

  const onChange_ = (e: ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    field.setValue(type === 'number'
      ? parseNumber(e.target.value)
      : e.target.value);
  };

  const onFocus_ = (e: FocusEvent<HTMLInputElement>) => {
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLInputElement>) => {
    field.setFocused(false);
    onBlur?.(e);
  };

  const onWheel_ = (e: WheelEvent<HTMLInputElement>) => {
    if (onWheel) {
      onWheel(e);
    } else if (type === 'number') {
      inputRef.current?.blur();
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    if (target.closest('input, button, a')) {
      return;
    }

    e.preventDefault();
    inputRef.current?.focus();
  };

  return (
    <div
      data-slot="text-field"
      data-invalid={field.controlProps['data-invalid']}
      data-disabled={field.controlProps['data-disabled']}
      style={style}
      className={classNames(
        'j-text-field',
        'relative flex items-center gap-2 cursor-text',
        'h-(--control-height) px-(--control-input-padding-x)',
        'rounded-md border border-input bg-background bg-clip-padding',
        controlTextClassName,
        'transition-colors',
        'focus-within:outline-2 focus-within:-outline-offset-1',
        'focus-within:outline-ring data-[invalid]:outline-danger',
        'data-[invalid]:border-danger',
        'data-[disabled]:cursor-not-allowed data-[disabled]:border-border',
        'data-[disabled]:bg-muted data-[disabled]:opacity-50',
        '[&>[data-slot=icon]]:text-muted-foreground',
        getControlSizeClassName(size),
        className,
      )}
      onPointerDown={onPointerDown}
    >
      <input
        { ...rest }
        { ...field.controlProps }
        ref={mergedRef}
        type={type}
        value={field.value ?? ''}
        className={classNames(
          'h-full min-w-0 flex-1 bg-transparent text-foreground outline-none',
          'placeholder:text-muted-foreground disabled:cursor-not-allowed',
        )}
        onChange={onChange_}
        onFocus={onFocus_}
        onBlur={onBlur_}
        onWheel={onWheel_}
      />
      { children }
    </div>
  );
};

TextFieldRoot.displayName = 'TextField.Root';

export default TextFieldRoot;
