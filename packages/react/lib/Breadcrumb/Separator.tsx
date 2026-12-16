import type { ComponentPropsWithRef } from 'react';
import { classNames } from '@junipero/core';

import { ChevronRight } from '../icons';

export declare interface BreadcrumbSeparatorProps
  extends ComponentPropsWithRef<'li'> {}

const BreadcrumbSeparator = ({
  children,
  className,
  ...rest
}: BreadcrumbSeparatorProps) => (
  <li
    role="presentation"
    aria-hidden="true"
    data-slot="breadcrumb-separator"
    { ...rest }
    className={classNames(
      'j-breadcrumb-separator',
      'inline-flex items-center text-muted-foreground',
      className,
    )}
  >
    { children ?? <ChevronRight size={14} /> }
  </li>
);

BreadcrumbSeparator.displayName = 'Breadcrumb.Separator';

export default BreadcrumbSeparator;
