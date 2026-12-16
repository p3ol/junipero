import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Trigger } from '@radix-ui/react-tabs';

import { useTabs } from './context';

export declare interface TabsTriggerProps
  extends ComponentPropsWithRef<typeof Trigger> {}

const TabsTrigger = ({
  className,
  disabled,
  ...rest
}: TabsTriggerProps) => {
  const { variant, disabled: disabledAll } = useTabs();

  return (
    <Trigger
      data-slot="tabs-trigger"
      data-variant={variant}
      { ...rest }
      disabled={disabled ?? disabledAll}
      className={classNames(
        'j-tabs-trigger',
        'inline-flex shrink-0 cursor-pointer items-center justify-center',
        'gap-1.5 whitespace-nowrap font-medium text-muted-foreground',
        'outline-none transition-colors select-none hover:text-foreground',
        'focus-visible:ring-2 focus-visible:ring-ring',
        'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:pointer-events-none disabled:opacity-50',
        'data-[state=active]:text-foreground [&_svg]:size-4',
        variant === 'segmented'
          ? 'rounded-md border border-transparent px-3 py-1.5 text-small ' +
            'data-[state=active]:border-border ' +
            'data-[state=active]:bg-background'
          : 'relative rounded-sm text-sm after:absolute after:inset-x-0 ' +
            'after:-bottom-px after:h-0.5 after:bg-transparent ' +
            'data-[state=active]:after:bg-primary',
        className,
      )}
    />
  );
};

TabsTrigger.displayName = 'Tabs.Trigger';

export default TabsTrigger;
