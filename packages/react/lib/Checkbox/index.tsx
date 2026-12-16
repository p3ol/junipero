import {
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
} from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';
import * as RadixCheckbox from '@radix-ui/react-checkbox';

import {
  type FieldValidateFlags,
  type FieldValueMeta,
  useFieldState,
  useFormResetGuard,
} from '../Field/context';
import { Check, Minus } from '../icons';

export declare type CheckboxCheckedState = boolean | 'indeterminate';

export declare interface CheckboxProps extends Omit<
  ComponentPropsWithRef<typeof RadixCheckbox.Root>,
  'checked' | 'defaultChecked' | 'onCheckedChange'
> {
  checked?: CheckboxCheckedState;
  defaultChecked?: CheckboxCheckedState;
  description?: ReactNode;
  invalid?: boolean;
  onCheckedChange?(
    checked: CheckboxCheckedState,
    meta: FieldValueMeta,
  ): void;
  onValidate?(
    checked: CheckboxCheckedState,
    flags: FieldValidateFlags,
  ): boolean;
}

const Checkbox = ({
  checked,
  children,
  className,
  defaultChecked = false,
  description,
  disabled,
  id,
  invalid,
  ref,
  required,
  style,
  onBlur,
  onCheckedChange,
  onFocus,
  onKeyDown,
  onValidate = (value, flags) => value === true || !flags.required,
  ...rest
}: CheckboxProps) => {
  const generatedId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMergedRefs(ref, buttonRef);
  const resettingRef = useFormResetGuard();
  const field = useFieldState<CheckboxCheckedState>({
    defaultValue: defaultChecked,
    disabled,
    id,
    invalid,
    required,
    value: checked,
    onValidate,
    onValueChange: onCheckedChange,
  }, buttonRef);
  const controlId = field.controlProps.id ?? generatedId;
  const hasLabel = !!children || !!description;

  const onCheckedChange_ = (next: CheckboxCheckedState) => {
    if (!resettingRef.current) {
      field.setValue(next);
    }
  };

  const onKeyDown_ = (e: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);

    if (e.key === 'Enter' && !field.disabled) {
      field.setValue(field.value !== true);
    }
  };

  const onFocus_ = (e: FocusEvent<HTMLButtonElement>) => {
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLButtonElement>) => {
    field.setFocused(false);
    onBlur?.(e);
  };

  return (
    <div
      data-slot="checkbox-wrapper"
      data-state={field.value === 'indeterminate'
        ? 'indeterminate'
        : field.value ? 'checked' : 'unchecked'}
      data-invalid={field.controlProps['data-invalid']}
      data-disabled={field.controlProps['data-disabled']}
      style={style}
      className={classNames(
        'j-checkbox-wrapper',
        'flex items-start gap-2.5 data-[disabled]:opacity-50',
        className,
      )}
    >
      <div className="flex pt-0.5">
        <RadixCheckbox.Root
          data-slot="checkbox"
          { ...rest }
          { ...field.controlProps }
          id={controlId}
          aria-describedby={[
            field.controlProps['aria-describedby'],
            description && `${controlId}-description`,
          ].filter(Boolean).join(' ') || undefined}
          ref={mergedRef}
          checked={field.value}
          className={classNames(
            'j-checkbox',
            'peer relative flex size-4 shrink-0 items-center justify-center',
            'cursor-pointer rounded-sm border border-input',
            'bg-background bg-clip-padding',
            'text-primary-foreground outline-none transition-colors',
            'focus-visible:ring-2 focus-visible:ring-ring',
            'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            'data-[state=checked]:border-primary',
            'data-[state=checked]:bg-primary',
            'data-[state=indeterminate]:border-primary',
            'data-[state=indeterminate]:bg-primary',
            'data-[invalid]:border-danger',
            'disabled:cursor-not-allowed',
          )}
          onCheckedChange={onCheckedChange_}
          onKeyDown={onKeyDown_}
          onFocus={onFocus_}
          onBlur={onBlur_}
        >
          <RadixCheckbox.Indicator
            data-slot="checkbox-indicator"
            className="j-checkbox-indicator flex items-center justify-center"
          >
            { field.value === 'indeterminate'
              ? <Minus size={12} strokeWidth={2.5} />
              : <Check size={12} strokeWidth={2.5} /> }
          </RadixCheckbox.Indicator>
        </RadixCheckbox.Root>
      </div>
      { hasLabel && (
        <div className="flex flex-col gap-0.5">
          { children && (
            <label
              htmlFor={controlId}
              data-slot="checkbox-label"
              className={classNames(
                'j-checkbox-label',
                'cursor-pointer text-sm text-foreground select-none',
                'in-data-[disabled]:cursor-not-allowed',
              )}
            >
              { children }
            </label>
          ) }
          { description && (
            <p
              id={`${controlId}-description`}
              data-slot="checkbox-description"
              className="j-checkbox-description text-small text-muted-foreground"
            >
              { description }
            </p>
          ) }
        </div>
      ) }
    </div>
  );
};

Checkbox.displayName = 'Checkbox';

export default Checkbox;
