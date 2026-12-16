import {
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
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

export declare interface TextAreaProps extends Omit<
  ComponentPropsWithRef<'textarea'>,
  'value' | 'defaultValue'
>, FieldStateProps<string> {
  size?: ControlSize;
}

const TextArea = ({
  className,
  defaultValue = '',
  disabled,
  id,
  invalid,
  ref,
  required,
  size,
  value: valueProp,
  onBlur,
  onChange,
  onFocus,
  onValidate,
  onValueChange,
  ...rest
}: TextAreaProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mergedRef = useMergedRefs(ref, textareaRef);
  const field = useFieldState<string>({
    defaultValue,
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate,
    onValueChange,
  }, textareaRef);

  const onChange_ = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e);
    field.setValue(e.target.value);
  };

  const onFocus_ = (e: FocusEvent<HTMLTextAreaElement>) => {
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLTextAreaElement>) => {
    field.setFocused(false);
    onBlur?.(e);
  };

  return (
    <textarea
      data-slot="text-area"
      { ...rest }
      { ...field.controlProps }
      ref={mergedRef}
      value={field.value ?? ''}
      className={classNames(
        'j-text-area',
        'flex min-h-16 w-full resize-y',
        'px-(--control-input-padding-x) py-2',
        'rounded-md border border-input bg-background bg-clip-padding',
        controlTextClassName,
        'text-foreground placeholder:text-muted-foreground',
        'transition-colors',
        'focus-visible:outline-2 focus-visible:-outline-offset-1',
        'focus-visible:outline-ring aria-[invalid=true]:outline-danger',
        'data-[invalid]:border-danger',
        'data-[disabled]:cursor-not-allowed data-[disabled]:border-border',
        'data-[disabled]:bg-muted data-[disabled]:opacity-50',
        getControlSizeClassName(size),
        className,
      )}
      onChange={onChange_}
      onFocus={onFocus_}
      onBlur={onBlur_}
    />
  );
};

TextArea.displayName = 'TextArea';

export default TextArea;
