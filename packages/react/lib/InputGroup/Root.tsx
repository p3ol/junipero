import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

import { type ControlSize, getControlSizeClassName } from '../Button';

export declare interface InputGroupRootProps
  extends ComponentPropsWithRef<'div'> {
  asChild?: boolean;
  size?: ControlSize;
}

const InputGroupRoot = ({
  asChild,
  className,
  size,
  ...rest
}: InputGroupRootProps) => {
  const Comp = asChild ? Slot : 'div';

  return (
    <Comp
      role="group"
      data-slot="input-group"
      { ...rest }
      className={classNames(
        'j-input-group',
        'relative flex w-full items-stretch rounded-md',
        '[&>*]:min-w-0 [&>*]:[box-shadow:none]!',
        '[&>*:focus-within]:z-10 [&>*:focus-visible]:z-10',
        '[&>*:not(:first-child)]:-ml-px',
        '[&>*:not(:first-child)]:rounded-l-none',
        '[&>*:not(:last-child)]:rounded-r-none',
        '[&>:not([data-slot=input-group-addon],[data-slot*=button])]:flex-1',
        getControlSizeClassName(size),
        className,
      )}
    />
  );
};

InputGroupRoot.displayName = 'InputGroup.Root';

export default InputGroupRoot;
