import {
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useLayoutEffect,
} from 'react';
import { classNames } from '@junipero/core';
import * as RadixRadioGroup from '@radix-ui/react-radio-group';

import {
  type RadioGroupValue,
  getRadioGroupValueKey,
  useRadioGroup,
} from './context';

export declare interface RadioGroupItemProps extends Omit<
  ComponentPropsWithRef<typeof RadixRadioGroup.Item>,
  'value'
> {
  description?: ReactNode;
  value: RadioGroupValue;
}

const RadioGroupItem = ({
  children,
  className,
  description,
  disabled,
  id,
  style,
  value,
  onKeyDown,
  ...rest
}: RadioGroupItemProps) => {
  const generatedId = useId();
  const group = useRadioGroup();
  const itemId = id ?? generatedId;
  const key = getRadioGroupValueKey(value) ?? '';
  const isDisabled = disabled || group?.disabled;
  const register = group?.register;
  const boxed = group?.variant === 'boxed';

  useLayoutEffect(() => register?.(key, value), [register, key, value]);

  const onKeyDown_ = (e: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(e);

    if (e.key === 'Enter' && !isDisabled) {
      e.currentTarget.click();
    }
  };

  return (
    <div
      data-slot="radio-group-item-wrapper"
      data-disabled={isDisabled ? '' : undefined}
      style={style}
      className={classNames(
        'j-radio-group-item-wrapper',
        'flex items-start gap-2.5 data-[disabled]:opacity-50',
        boxed && classNames(
          'relative rounded-md border border-border p-3 transition-colors',
          'has-[[data-state=checked]]:border-foreground',
          'group-data-[invalid]/radio-group:border-danger',
        ),
        className,
      )}
    >
      <div className="flex pt-0.5">
        <RadixRadioGroup.Item
          data-slot="radio-group-item"
          { ...rest }
          id={itemId}
          value={key}
          disabled={disabled}
          aria-describedby={description ? `${itemId}-description` : undefined}
          className={classNames(
            'j-radio-group-item',
            'peer relative flex size-4 shrink-0 cursor-pointer items-center',
            'justify-center rounded-full border border-input',
            'bg-background bg-clip-padding',
            'outline-none transition-colors',
            'focus-visible:ring-2 focus-visible:ring-ring',
            'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            'data-[state=checked]:border-primary',
            'group-data-[invalid]/radio-group:border-danger',
            'disabled:cursor-not-allowed',
          )}
          onKeyDown={onKeyDown_}
        >
          <RadixRadioGroup.Indicator
            data-slot="radio-group-indicator"
            className="j-radio-group-indicator size-2 rounded-full bg-primary"
          />
        </RadixRadioGroup.Item>
      </div>
      { (children || description) && (
        <div className="flex flex-col gap-0.5">
          { children && (
            <label
              htmlFor={itemId}
              data-slot="radio-group-item-label"
              className={classNames(
                'j-radio-group-item-label',
                'cursor-pointer text-sm text-foreground select-none',
                'in-data-[disabled]:cursor-not-allowed',
                boxed && 'after:absolute after:inset-0',
              )}
            >
              { children }
            </label>
          ) }
          { description && (
            <p
              id={`${itemId}-description`}
              data-slot="radio-group-item-description"
              className="j-radio-group-item-description text-small text-muted-foreground"
            >
              { description }
            </p>
          ) }
        </div>
      ) }
    </div>
  );
};

RadioGroupItem.displayName = 'RadioGroup.Item';

export default RadioGroupItem;
