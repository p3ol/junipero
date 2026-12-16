import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

import { controlTextClassName } from '../Button';

export declare interface InputGroupAddonProps
  extends ComponentPropsWithRef<'div'> {
  asChild?: boolean;
}

const InputGroupAddon = ({
  asChild,
  className,
  ...rest
}: InputGroupAddonProps) => {
  const Comp = asChild ? Slot : 'div';

  return (
    <Comp
      data-slot="input-group-addon"
      { ...rest }
      className={classNames(
        'j-input-group-addon',
        'flex shrink-0 items-center gap-(--control-gap) overflow-hidden',
        'h-(--control-height) px-(--control-input-padding-x)',
        'rounded-md border border-input bg-muted bg-clip-padding',
        controlTextClassName,
        'whitespace-nowrap text-muted-foreground',
        '[&_svg]:size-4',
        className,
      )}
    />
  );
};

InputGroupAddon.displayName = 'InputGroup.Addon';

export default InputGroupAddon;
