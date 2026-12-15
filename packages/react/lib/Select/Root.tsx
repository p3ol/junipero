import { useEffect, useRef, useState } from 'react';
import { type SelectProps, Root } from '@radix-ui/react-select';
import { useControllableState } from '@junipero/hooks';

import { type FieldStateProps, useFieldState } from '../Field/useFieldState';
import { SelectContext } from './context';

export declare interface SelectRootProps extends Omit<
  SelectProps,
  'value' | 'defaultValue' | 'onValueChange' | 'disabled' | 'required'
>, FieldStateProps<string> {}

const SelectRoot = ({
  defaultOpen,
  defaultValue,
  disabled,
  id,
  invalid,
  open: openProp,
  required,
  value: valueProp,
  onOpenChange,
  onValidate,
  onValueChange,
  ...rest
}: SelectRootProps) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const resettingRef = useRef(false);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const field = useFieldState<string>({
    defaultValue,
    disabled,
    id,
    invalid,
    required,
    value: valueProp,
    onValidate,
    onValueChange,
  }, triggerRef);

  useEffect(() => {
    const form = triggerRef.current?.form;

    if (!form) {
      return;
    }

    const onReset = () => {
      resettingRef.current = true;
      queueMicrotask(() => {
        resettingRef.current = false;
      });
    };

    form.addEventListener('reset', onReset, true);

    return () => form.removeEventListener('reset', onReset, true);
  }, []);

  const onValueChange_ = (next: string) => {
    if (!resettingRef.current && next !== field.value) {
      field.setValue(next);
    }
  };

  return (
    <SelectContext
      value={{
        open,
        triggerRef,
        controlProps: field.controlProps,
        page,
        setFocused: field.setFocused,
        setPage,
      }}
    >
      <Root
        { ...rest }
        open={open}
        value={field.value ?? ''}
        disabled={field.disabled}
        required={field.required}
        onOpenChange={setOpen}
        onValueChange={onValueChange_}
      />
    </SelectContext>
  );
};

SelectRoot.displayName = 'Select.Root';

export default SelectRoot;
