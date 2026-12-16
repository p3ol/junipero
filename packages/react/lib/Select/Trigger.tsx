import type { ComponentPropsWithRef, FocusEvent } from 'react';
import { classNames } from '@junipero/core';
import { useMergedRefs } from '@junipero/hooks';
import { Icon, Trigger } from '@radix-ui/react-select';

import {
  type ControlSize,
  controlTextClassName,
  getControlSizeClassName,
} from '../Button';
import { ChevronDown, ChevronUp } from '../icons';
import { useSelect } from './context';

export declare interface SelectTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {
  size?: ControlSize;
}

export const getSelectTriggerClassName = ({
  size,
  className,
}: Pick<SelectTriggerProps, 'size' | 'className'> = {}) => classNames(
  'relative flex w-full items-center gap-2 text-left',
  'h-(--control-height) px-(--control-input-padding-x)',
  'rounded-md border border-input bg-background bg-clip-padding',
  controlTextClassName,
  'text-foreground',
  'cursor-pointer transition-colors',
  'focus-visible:outline-2 focus-visible:-outline-offset-1',
  'focus-visible:outline-ring',
  'data-[state=open]:outline-2 data-[state=open]:-outline-offset-1',
  'data-[state=open]:outline-ring data-[invalid]:outline-danger',
  'data-[placeholder]:text-muted-foreground',
  'data-[invalid]:border-danger',
  'data-[disabled]:cursor-not-allowed data-[disabled]:border-border',
  'data-[disabled]:bg-muted data-[disabled]:opacity-50',
  getControlSizeClassName(size),
  className,
);

const SelectTrigger = ({
  children,
  className,
  ref,
  size,
  onBlur,
  onFocus,
  ...rest
}: SelectTriggerProps) => {
  const select = useSelect();
  const mergedRef = useMergedRefs(ref, select?.triggerRef);
  const {
    disabled: _disabled,
    required: _required,
    ...controlProps
  } = select?.controlProps ?? {};

  const onFocus_ = (e: FocusEvent<HTMLButtonElement>) => {
    select?.setFocused(true);
    onFocus?.(e);
  };

  const onBlur_ = (e: FocusEvent<HTMLButtonElement>) => {
    if (!select?.open) {
      select?.setFocused(false);
    }

    onBlur?.(e);
  };

  return (
    <Trigger
      data-slot="select-trigger"
      { ...controlProps }
      { ...rest }
      ref={mergedRef}
      className={classNames('j-select-trigger', getSelectTriggerClassName({ size, className }))}
      onFocus={onFocus_}
      onBlur={onBlur_}
    >
      { children }
      <Icon asChild>
        { select?.open
          ? <ChevronUp className="ml-auto text-muted-foreground" />
          : <ChevronDown className="ml-auto text-muted-foreground" /> }
      </Icon>
    </Trigger>
  );
};

SelectTrigger.displayName = 'Select.Trigger';

export default SelectTrigger;
