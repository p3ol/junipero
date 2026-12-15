import { type RefObject, createContext, use } from 'react';

import type { GraphStore } from './store';

export declare interface GraphNodeContextType {
  id: string;
  innerRef: RefObject<HTMLElement | null>;
}

export const GraphContext = createContext<GraphStore | null>(null);

export const GraphNodeContext =
  createContext<GraphNodeContextType | null>(null);

export const useGraph = () => use(GraphContext);

export const useGraphNode = () => use(GraphNodeContext);
