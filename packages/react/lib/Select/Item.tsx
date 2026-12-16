import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Item, ItemIndicator, ItemText } from '@radix-ui/react-select';

import { Check } from '../icons';

export declare interface SelectItemProps
  extends ComponentPropsWithRef<typeof Item> {}

export const getSelectItemClassName = (className?: string) => classNames(
  'relative flex h-8 w-full cursor-default select-none items-center gap-2',
  'rounded-md pr-2 pl-8 text-sm text-popover-foreground outline-none',
  'data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground',
  'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
  className,
);

const SelectItem = ({ children, className, ...rest }: SelectItemProps) => (
  <Item
    data-slot="select-item"
    { ...rest }
    className={classNames('j-select-item', getSelectItemClassName(className))}
  >
    <span className="absolute left-2 flex size-4 items-center justify-center">
      <ItemIndicator data-slot="select-item-indicator" className="j-select-item-indicator" asChild>
        <Check />
      </ItemIndicator>
    </span>
    <ItemText asChild>
      <span className="min-w-0 flex-1 truncate">{ children }</span>
    </ItemText>
  </Item>
);

SelectItem.displayName = 'Select.Item';

export default SelectItem;
