import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { ScrollUpButton } from '@radix-ui/react-select';

import { ChevronUp } from '../icons';

export declare interface SelectScrollUpButtonProps
  extends ComponentPropsWithRef<typeof ScrollUpButton> {}

const SelectScrollUpButton = ({
  children,
  className,
  ...rest
}: SelectScrollUpButtonProps) => (
  <ScrollUpButton
    data-slot="select-scroll-up-button"
    { ...rest }
    className={classNames(
      'j-select-scroll-up-button',
      'flex h-6 cursor-default items-center justify-center',
      'text-muted-foreground',
      className,
    )}
  >
    { children ?? <ChevronUp /> }
  </ScrollUpButton>
);

SelectScrollUpButton.displayName = 'Select.ScrollUpButton';

export default SelectScrollUpButton;
