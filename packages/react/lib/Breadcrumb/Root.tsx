import {
  type ComponentPropsWithRef,
  type ReactNode,
  Children,
  Fragment,
  isValidElement,
  useMemo,
  useState,
} from 'react';
import { classNames, exists } from '@junipero/core';

import { BreadcrumbItemContext } from './context';
import { Ellipsis } from '../icons';
import Item from './Item';
import Separator from './Separator';

export declare interface BreadcrumbRootProps
  extends ComponentPropsWithRef<'nav'> {
  ellipsisLabel?: string;
  items?: ReactNode[];
  maxItems?: number;
  separator?: ReactNode;
  filterItem?(child: ReactNode): boolean;
}

const BreadcrumbRoot = ({
  children,
  ellipsisLabel = 'Show all items',
  items,
  maxItems,
  separator = <Separator />,
  filterItem = child => isValidElement(child) && child.type === Item,
  className,
  ...rest
}: BreadcrumbRootProps) => {
  const [opened, setOpened] = useState(false);

  const availableItems = useMemo<ReactNode[]>(() => (
    items
      ? items.map((item, i) => <Item key={i}>{ item }</Item>)
      : Children
        .toArray(children)
        .flatMap(child => (
          isValidElement<{ children?: ReactNode }>(child) &&
          child.type === Fragment
            ? Children.toArray(child.props.children)
            : [child]
        ))
        .filter(filterItem)
  ), [children, items, filterItem]);

  const collapsed = !opened && exists(maxItems) &&
    availableItems.length > maxItems;

  const rendered = collapsed
    ? [
      ...availableItems.slice(0, Math.ceil(maxItems / 2)),
      (
        <li
          key="ellipsis"
          data-slot="breadcrumb-ellipsis"
          className="j-breadcrumb-ellipsis inline-flex items-center"
        >
          <button
            type="button"
            aria-label={ellipsisLabel}
            onClick={() => setOpened(true)}
            className={classNames(
              'inline-flex size-5 cursor-pointer items-center justify-center',
              'rounded-sm text-muted-foreground outline-none',
              'transition-colors hover:text-foreground',
              'focus-visible:ring-2 focus-visible:ring-ring',
              'focus-visible:ring-offset-2',
              'focus-visible:ring-offset-background',
            )}
          >
            <Ellipsis />
          </button>
        </li>
      ),
      ...(Math.floor(maxItems / 2) > 0
        ? availableItems.slice(-Math.floor(maxItems / 2))
        : []),
    ]
    : availableItems;

  return (
    <nav
      aria-label="Breadcrumb"
      data-slot="breadcrumb"
      data-state={collapsed ? 'collapsed' : 'expanded'}
      { ...rest }
      className={classNames('j-breadcrumb', className)}
    >
      <ol
        data-slot="breadcrumb-list"
        className={classNames(
          'j-breadcrumb-list',
          'flex flex-wrap items-center gap-1.5',
          'text-sm text-muted-foreground',
        )}
      >
        { rendered.map((item, i) => (
          <Fragment key={i}>
            { i > 0 && separator }
            <BreadcrumbItemContext value={{ last: i === rendered.length - 1 }}>
              { item }
            </BreadcrumbItemContext>
          </Fragment>
        )) }
      </ol>
    </nav>
  );
};

BreadcrumbRoot.displayName = 'Breadcrumb.Root';

export default BreadcrumbRoot;
