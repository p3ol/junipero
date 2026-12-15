import {
  type RefObject,
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useControllableState } from '@junipero/hooks';

export declare interface FieldState {
  valid: boolean;
  dirty: boolean;
  focused: boolean;
}

export declare interface FieldContextType extends FieldState {
  id: string;
  labelId: string;
  descriptionId: string;
  messageId: string;
  disabled?: boolean;
  required?: boolean;
  invalid: boolean;
  hasMessage: boolean;
  setHasMessage(hasMessage: boolean): void;
  update(state: Partial<FieldState>): void;
}

export const FieldContext = createContext<FieldContextType | null>(null);

export const useField = () => use(FieldContext);

export declare interface FieldValueMeta {
  valid: boolean;
  dirty: boolean;
}

export declare interface FieldValidateFlags {
  required: boolean;
  dirty: boolean;
}

export declare interface FieldStateProps<T> {
  defaultValue?: T;
  disabled?: boolean;
  id?: string;
  invalid?: boolean;
  required?: boolean;
  value?: T;
  onValidate?(value: T, flags: FieldValidateFlags): boolean;
  onValueChange?(value: T, meta: FieldValueMeta): void;
}

export const defaultValidate = <T>(
  value: T,
  { required }: FieldValidateFlags,
) => (Array.isArray(value) ? value.length > 0 : !!value || value === 0) ||
  !required;

export const useFieldState = <T>({
  defaultValue,
  disabled,
  id,
  invalid,
  required,
  value: valueProp,
  onValidate = defaultValidate,
  onValueChange,
}: FieldStateProps<T>, formElementRef?: RefObject<{
  form?: HTMLFormElement | null;
} | null>) => {
  const field = useField();
  const [dirty, setDirty] = useState(false);
  const [value, setValueState] = useControllableState<T>({
    value: valueProp,
    defaultValue,
  });

  const isRequired = required ?? field?.required ?? false;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const validate = (v: T, d: boolean) => invalid !== undefined
    ? !invalid
    : onValidate(v, { required: isRequired, dirty: d });
  const valid = validate(value, dirty);
  const isInvalid = invalid ?? (!valid && dirty);
  const update = field?.update;

  useEffect(() => {
    update?.({ valid, dirty });
  }, [update, valid, dirty]);

  const setValue = (next: T) => {
    setDirty(true);
    setValueState(next);
    onValueChange?.(next, { valid: validate(next, true), dirty: true });
  };

  const reset = useCallback(() => {
    setDirty(false);
    setValueState(defaultValue);
  }, [setValueState, defaultValue]);

  const setFocused = (focused: boolean) => {
    update?.({ focused });
  };

  useEffect(() => {
    const form = formElementRef?.current?.form;

    if (!form) {
      return;
    }

    form.addEventListener('reset', reset);

    return () => form.removeEventListener('reset', reset);
  }, [formElementRef, reset]);

  const describedBy = [
    field?.descriptionId,
    field?.invalid && field?.hasMessage ? field?.messageId : null,
  ].filter(Boolean).join(' ') || undefined;

  return {
    value,
    setValue,
    valid,
    dirty,
    invalid: isInvalid,
    disabled: isDisabled,
    required: isRequired,
    reset,
    setFocused,
    controlProps: {
      id: id ?? field?.id,
      disabled: isDisabled,
      required: isRequired,
      'aria-invalid': isInvalid || undefined,
      'aria-describedby': describedBy,
      'data-invalid': isInvalid ? '' : undefined,
      'data-dirty': dirty ? '' : undefined,
      'data-disabled': isDisabled ? '' : undefined,
    },
  };
};

export const useFormResetGuard = () => {
  const resettingRef = useRef(false);

  useEffect(() => {
    const start = () => {
      resettingRef.current = true;
    };

    const end = () => {
      resettingRef.current = false;
    };

    document.addEventListener('reset', start, true);
    document.addEventListener('reset', end);

    return () => {
      document.removeEventListener('reset', start, true);
      document.removeEventListener('reset', end);
    };
  }, []);

  return resettingRef;
};
