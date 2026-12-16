import {
  type ComponentPropsWithRef,
  useId,
  useMemo,
  useReducer,
  useState,
} from 'react';
import { classNames, mockState } from '@junipero/core';

import { type FieldContextType, type FieldState, FieldContext } from './context';

export declare interface FieldRootProps extends ComponentPropsWithRef<'div'> {
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
}

const FieldRoot = ({
  className,
  disabled,
  id,
  invalid,
  required,
  ...rest
}: FieldRootProps) => {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [hasMessage, setHasMessage] = useState(false);
  const [state, dispatch] = useReducer(mockState<FieldState>, {
    valid: true,
    dirty: false,
    focused: false,
  });

  const isInvalid = invalid ?? (!state.valid && state.dirty && !state.focused);

  const context = useMemo<FieldContextType>(() => ({
    ...state,
    id: fieldId,
    labelId: `${fieldId}-label`,
    descriptionId: `${fieldId}-description`,
    messageId: `${fieldId}-message`,
    disabled,
    required,
    invalid: isInvalid,
    hasMessage,
    setHasMessage,
    update: dispatch,
  }), [state, fieldId, disabled, required, isInvalid, hasMessage]);

  return (
    <FieldContext value={context}>
      <div
        data-slot="field"
        data-invalid={isInvalid || undefined}
        data-disabled={disabled || undefined}
        { ...rest }
        className={classNames('j-field', 'group/field flex flex-col gap-1.5', className)}
      />
    </FieldContext>
  );
};

FieldRoot.displayName = 'Field.Root';

export default FieldRoot;
