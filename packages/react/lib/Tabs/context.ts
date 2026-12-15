import { createContext, use } from 'react';

export declare type TabsVariant = 'line' | 'segmented';

export declare interface TabsContextType {
  variant: TabsVariant;
  disabled?: boolean;
}

export const TabsContext = createContext<TabsContextType>({ variant: 'line' });

export const useTabs = () => use(TabsContext);
