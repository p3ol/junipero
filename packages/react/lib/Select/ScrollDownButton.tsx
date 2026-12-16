import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { ScrollDownButton } from '@radix-ui/react-select';

import { ChevronDown } from '../icons';

export declare interface SelectScrollDownButtonProps
  extends ComponentPropsWithRef<typeof ScrollDownButton> {}

const SelectScrollDownButton = ({
  children,
  className,
  ...rest
}: SelectScrollDownButtonProps) => (
  <ScrollDownButton
    data-slot="select-scroll-down-button"
    { ...rest }
    className={classNames(
      'j-select-scroll-down-button',
      'flex h-6 cursor-default items-center justify-center',
      'text-muted-foreground',
      className,
    )}
  >
    { children ?? <ChevronDown /> }
  </ScrollDownButton>
);

SelectScrollDownButton.displayName = 'Select.ScrollDownButton';

export default SelectScrollDownButton;
