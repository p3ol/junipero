import {
  type ComponentPropsWithRef,
  type FocusEvent,
  useId,
  useRef,
} from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';
import * as RadixSwitch from '@radix-ui/react-switch';

import {
  type FieldValidateFlags,
  type FieldValueMeta,
  useFieldState,
  useFormResetGuard,
} from '../Field/context';

export declare interface SwitchProps extends Omit<
  ComponentPropsWithRef<typeof RadixSwitch.Root>,
  'onCheckedChange'
> {
  invalid?: boolean;
  onCheckedChange?(checked: boolean, meta: FieldValueMeta): void;
  onValidate?(checked: boolean, flags: FieldValidateFlags): boolean;
}

const Switch = ({
  checked,
  children,
  className,
  defaultChecked = false,
  disabled,
  id,
  invalid,
  ref,
  required,
  style,
  onBlur,
  onCheckedChange,
  onFocus,
  onValidate = (value, flags) => value || !flags.required,
  ...rest
}: SwitchProps) => {
  const generatedId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMergedRefs(ref, buttonRef);
  const resettingRef = useFormResetGuard();
  const field = useFieldState<boolean>({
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

  const onCheckedChange_ = (next: boolean) => {
    if (!resettingRef.current) {
      field.setValue(next);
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
      data-slot="switch-wrapper"
      data-state={field.value ? 'checked' : 'unchecked'}
      data-invalid={field.controlProps['data-invalid']}
      data-disabled={field.controlProps['data-disabled']}
      style={style}
      className={classNames(
        'j-switch-wrapper',
        'flex items-center gap-3 data-[disabled]:opacity-50',
        className,
      )}
    >
      <RadixSwitch.Root
        data-slot="switch"
        { ...rest }
        { ...field.controlProps }
        id={controlId}
        ref={mergedRef}
        checked={field.value ?? false}
        className={classNames(
          'j-switch',
          'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center',
          'rounded-full bg-input p-0.5 outline-none transition-colors',
          'focus-visible:ring-2 focus-visible:ring-ring',
          'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'data-[state=checked]:bg-primary',
          'data-[state=unchecked]:data-[invalid]:bg-danger',
          'disabled:cursor-not-allowed',
        )}
        onCheckedChange={onCheckedChange_}
        onFocus={onFocus_}
        onBlur={onBlur_}
      >
        <RadixSwitch.Thumb
          data-slot="switch-thumb"
          className={classNames(
            'j-switch-thumb',
            'pointer-events-none block size-4 rounded-full bg-background',
            'transition-transform data-[state=checked]:translate-x-4',
            'data-[state=checked]:bg-primary-foreground',
          )}
        />
      </RadixSwitch.Root>
      { children && (
        <label
          htmlFor={controlId}
          data-slot="switch-label"
          className={classNames(
            'j-switch-label',
            'cursor-pointer text-sm text-foreground select-none',
            'peer-disabled:cursor-not-allowed',
          )}
        >
          { children }
        </label>
      ) }
    </div>
  );
};

Switch.displayName = 'Switch';

export default Switch;
