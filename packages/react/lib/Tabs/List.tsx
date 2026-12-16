import { type ComponentPropsWithRef, useMemo } from 'react';
import { classNames } from '@junipero/core';
import { List } from '@radix-ui/react-tabs';

import { type TabsVariant, TabsContext, useTabs } from './context';

export declare interface TabsListProps
  extends ComponentPropsWithRef<typeof List> {
  variant?: TabsVariant;
}

const TabsList = ({
  className,
  variant: variantProp,
  ...rest
}: TabsListProps) => {
  const parent = useTabs();
  const variant = variantProp ?? parent.variant;
  const context = useMemo(() => ({
    ...parent,
    variant,
  }), [parent, variant]);

  return (
    <TabsContext value={context}>
      <List
        data-slot="tabs-list"
        data-variant={variant}
        { ...rest }
        className={classNames(
          'j-tabs-list',
          variant === 'segmented'
            ? 'inline-flex w-fit items-center rounded-lg bg-muted p-1'
            : 'flex h-10 items-stretch gap-6 border-b border-border',
          className,
        )}
      />
    </TabsContext>
  );
};

TabsList.displayName = 'Tabs.List';

export default TabsList;
