import {
  type ComponentPropsWithRef,
  type ReactNode,
  useMemo,
  useState,
} from 'react';
import { classNames } from '@junipero/core';
import { Root } from '@radix-ui/react-tabs';

import { type TabsContextType, type TabsVariant, TabsContext } from './context';
import List from './List';
import Trigger from './Trigger';
import Content from './Content';

export declare interface TabObject {
  title: ReactNode;
  content: ReactNode;
  value?: string;
  disabled?: boolean;
  props?: { disabled?: boolean };
}

export declare interface TabsRootProps
  extends Omit<ComponentPropsWithRef<typeof Root>, 'onToggle'> {
  active?: number;
  disabled?: boolean;
  tabs?: TabObject[];
  variant?: TabsVariant;
  onToggle?(index: number): void;
}

const TabsRoot = ({
  active,
  children,
  className,
  defaultValue,
  disabled,
  tabs,
  value,
  variant = 'line',
  onToggle,
  onValueChange,
  ...rest
}: TabsRootProps) => {
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? (active !== undefined || tabs ? String(active ?? 0) : '')
  );
  const [prevActive, setPrevActive] = useState(active);

  if (active !== prevActive) {
    setPrevActive(active);

    if (active !== undefined) {
      setInternalValue(String(active));
    }
  }

  const context = useMemo<TabsContextType>(() => ({
    variant,
    disabled,
  }), [variant, disabled]);

  const onValueChange_ = (next: string) => {
    setInternalValue(next);
    onValueChange?.(next);

    if (tabs) {
      onToggle?.(tabs.findIndex((t, i) => (t.value ?? String(i)) === next));
    } else if (!Number.isNaN(Number(next))) {
      onToggle?.(Number(next));
    }
  };

  return (
    <TabsContext value={context}>
      <Root
        data-slot="tabs"
        data-variant={variant}
        { ...rest }
        value={value ?? internalValue}
        onValueChange={onValueChange_}
        className={classNames(
          'j-tabs',
          'flex flex-col gap-4 data-[orientation=vertical]:flex-row',
          className,
        )}
      >
        { tabs ? (
          <>
            <List>
              { tabs.map((tab, i) => (
                <Trigger
                  key={tab.value ?? i}
                  value={tab.value ?? String(i)}
                  disabled={tab.disabled ?? tab.props?.disabled}
                >
                  { tab.title }
                </Trigger>
              )) }
            </List>
            { tabs.map((tab, i) => (
              <Content key={tab.value ?? i} value={tab.value ?? String(i)}>
                { tab.content }
              </Content>
            )) }
            { children }
          </>
        ) : children }
      </Root>
    </TabsContext>
  );
};

TabsRoot.displayName = 'Tabs.Root';

export default TabsRoot;
