import { type ComponentPropsWithRef, useLayoutEffect } from 'react';
import { classNames } from '@junipero/core';

import { CircleX } from '../icons';
import { useField } from './context';

export declare interface FieldMessageProps extends ComponentPropsWithRef<'p'> {
  forceMatch?: boolean;
}

const FieldMessage = ({
  children,
  className,
  forceMatch,
  ...rest
}: FieldMessageProps) => {
  const field = useField();
  const setHasMessage = field?.setHasMessage;

  useLayoutEffect(() => {
    setHasMessage?.(true);

    return () => setHasMessage?.(false);
  }, [setHasMessage]);

  if (!forceMatch && !field?.invalid) {
    return null;
  }

  return (
    <p
      id={field?.messageId}
      role="alert"
      data-slot="field-message"
      { ...rest }
      className={classNames(
        'j-field-message',
        'flex items-center gap-1.5 text-xs text-danger',
        className,
      )}
    >
      <CircleX size={14} />
      { children }
    </p>
  );
};

FieldMessage.displayName = 'Field.Message';

export default FieldMessage;
