import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';
import { Slot } from '@radix-ui/react-slot';

import { useBreadcrumbItem } from './context';

export declare interface BreadcrumbItemProps
  extends ComponentPropsWithRef<'a'> {
  asChild?: boolean;
  current?: boolean;
}

const BreadcrumbItem = ({
  asChild,
  className,
  current: currentProp,
  href,
  ...rest
}: BreadcrumbItemProps) => {
  const { last } = useBreadcrumbItem();
  const current = currentProp ?? last ?? false;
  const Comp = asChild ? Slot : href ? 'a' : 'span';

  return (
    <li
      data-slot="breadcrumb-item"
      className="j-breadcrumb-item inline-flex items-center gap-1.5"
    >
      <Comp
        data-slot="breadcrumb-link"
        aria-current={current ? 'page' : undefined}
        href={href}
        { ...rest }
        className={classNames(
          'j-breadcrumb-link',
          'rounded-sm text-sm outline-none transition-colors',
          'focus-visible:ring-2 focus-visible:ring-ring',
          'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          current
            ? 'font-medium text-foreground'
            : 'text-muted-foreground hover:text-foreground',
          className,
        )}
      />
    </li>
  );
};

BreadcrumbItem.displayName = 'Breadcrumb.Item';

export default BreadcrumbItem;
