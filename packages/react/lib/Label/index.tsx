import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

export declare interface LabelProps extends ComponentPropsWithRef<'label'> {}

const Label = ({ className, ...rest }: LabelProps) => (
  <label
    data-slot="label"
    { ...rest }
    className={classNames(
      'j-label',
      'inline-flex items-center gap-1.5 text-small font-medium',
      'text-foreground select-none',
      'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
      'group-data-[disabled]/field:opacity-50',
      className,
    )}
  />
);

Label.displayName = 'Label';

export default Label;
