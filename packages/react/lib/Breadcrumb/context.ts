import { createContext, use } from 'react';

export declare interface BreadcrumbItemContextType {
  last?: boolean;
}

export const BreadcrumbItemContext =
  createContext<BreadcrumbItemContextType>({});

export const useBreadcrumbItem = () => use(BreadcrumbItemContext);
