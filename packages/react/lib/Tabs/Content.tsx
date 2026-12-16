import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Content } from '@radix-ui/react-tabs';

export declare interface TabsContentProps
  extends ComponentPropsWithRef<typeof Content> {}

const TabsContent = ({ className, ...rest }: TabsContentProps) => (
  <Content
    data-slot="tabs-content"
    { ...rest }
    className={classNames(
      'j-tabs-content',
      'flex-1 rounded-sm outline-none',
      'focus-visible:ring-2 focus-visible:ring-ring',
      'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      className,
    )}
  />
);

TabsContent.displayName = 'Tabs.Content';

export default TabsContent;
