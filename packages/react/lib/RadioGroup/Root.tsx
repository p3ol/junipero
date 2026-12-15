import {
  type ComponentPropsWithRef,
  type FocusEvent,
  type ReactNode,
  useMemo,
  useRef,
} from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';
import * as RadixRadioGroup from '@radix-ui/react-radio-group';

import { type FieldStateProps, useFieldState } from '../Field/useFieldState';
import { useField } from '../Field/context';
import { useFormResetGuard } from '../Field/useFormResetGuard';
import {
  type RadioGroupContextType,
  type RadioGroupValue,
  type RadioGroupVariant,
  RadioGroupContext,
  getRadioGroupValueKey,
} from './context';
import Item from './Item';

export declare interface RadioGroupOption {
  description?: ReactNode;
  disabled?: boolean;
  id?: string | number;
  title?: ReactNode;
  value?: RadioGroupValue;
}

export declare type RadioGroupOptionType = RadioGroupOption | RadioGroupValue;

export declare interface RadioGroupRootProps extends Omit<
  ComponentPropsWithRef<typeof RadixRadioGroup.Root>,
  'value' | 'defaultValue' | 'onValueChange'
>, FieldStateProps<RadioGroupValue> {
  options?: RadioGroupOptionType[];
  variant?: RadioGroupVariant;
  parseDescription?(option: RadioGroupOptionType): ReactNode;
  parseTitle?(option: RadioGroupOptionType): ReactNode;
  parseValue?(option: RadioGroupOptionType): RadioGroupValue;
}

const RadioGroupRoot = ({
  children,
  className,
  defaultValue = null,
  disabled,
  form,
  id,
  invalid,
  options,
  ref,
  required,
  value: valueProp,
  variant = 'default',
  onBlur,
  onFocus,
  onValidate = (value, flags) =>
    (value !== undefined && value !== null) || !flags.required,
  onValueChange,
  parseDescription = option => (option as RadioGroupOption)?.description,
  parseTitle = option => (option as RadioGroupOption)?.title ??
    option?.toString?.(),
  parseValue = option => (option as RadioGroupOption)?.value ?? option,
  ...rest
}: RadioGroupRootProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(ref, rootRef);
  const itemsRef = useRef(new Map<string, RadioGroupValue>());
  const formRef = useRef({
    get form () {
      return (form
        ? document.getElementById(form)
        : rootRef.current?.closest('form')) as HTMLFormElement | null;
    },
  });
  const resettingRef = useFormResetGuard();
  const fieldContext = useField();
  const field = useFieldState<RadioGroupValue>({
    defaultValue,
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate,
    onValueChange,
  }, formRef);

  const context = useMemo<RadioGroupContextType>(() => ({
    disabled: field.disabled,
    variant,
    register: (key, value) => {
      itemsRef.current.set(key, value);

      return () => {
        if (itemsRef.current.get(key) === value) {
          itemsRef.current.delete(key);
        }
      };
    },
  }), [field.disabled, variant]);

  const onValueChange_ = (key: string) => {
    if (!resettingRef.current && itemsRef.current.has(key)) {
      field.setValue(itemsRef.current.get(key));
    }
  };

  const onFocus_ = (e: FocusEvent<HTMLDivElement>) => {
    field.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLDivElement>) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node)) {
      field.setFocused(false);
    }

    onBlur?.(e);
  };

  return (
    <RadioGroupContext value={context}>
      <RadixRadioGroup.Root
        data-slot="radio-group"
        data-variant={variant}
        aria-labelledby={fieldContext?.labelId}
        { ...rest }
        { ...field.controlProps }
        ref={mergedRef}
        form={form}
        value={getRadioGroupValueKey(
          options ? parseValue(field.value) : field.value
        )}
        className={classNames(
          'group/radio-group flex flex-col gap-3',
          'aria-[orientation=horizontal]:flex-row',
          className,
        )}
        onValueChange={onValueChange_}
        onFocus={onFocus_}
        onBlur={onBlur_}
      >
        { options?.map((option, index) => (
          <Item
            key={index}
            id={(option as RadioGroupOption)?.id?.toString()}
            value={parseValue(option)}
            disabled={(option as RadioGroupOption)?.disabled}
            description={parseDescription(option)}
          >
            { parseTitle(option) }
          </Item>
        )) }
        { children }
      </RadixRadioGroup.Root>
    </RadioGroupContext>
  );
};

RadioGroupRoot.displayName = 'RadioGroup.Root';

export default RadioGroupRoot;
