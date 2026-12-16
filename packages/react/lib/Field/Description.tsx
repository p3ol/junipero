import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { useField } from './context';

export declare interface FieldDescriptionProps
  extends ComponentPropsWithRef<'p'> {}

const FieldDescription = ({ className, ...rest }: FieldDescriptionProps) => {
  const field = useField();

  if (field?.invalid && field?.hasMessage) {
    return null;
  }

  return (
    <p
      id={field?.descriptionId}
      data-slot="field-description"
      { ...rest }
      className={classNames(
        'j-field-description',
        'text-xs text-muted-foreground',
        'group-data-[disabled]/field:opacity-50',
        className,
      )}
    />
  );
};

FieldDescription.displayName = 'Field.Description';

export default FieldDescription;
