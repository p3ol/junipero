import {
  use,
  useCallback,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';

import {
  AlertsContext,
  DropdownContext,
  FieldControlContext,
  ListContext,
  ToastsContext,
  ModalContext,
  InfiniteCanvasContext,
  GraphContext,
  GraphNodeContext,
} from './contexts';
import type {
  GraphConnection,
  GraphEdgeAnchors,
  GraphStore,
  GraphStoreKey,
} from './Graph/store';

export const useFieldControl = () => use(FieldControlContext);
export const useDropdown = () => use(DropdownContext);
export const useAlerts = () => use(AlertsContext);
export const useList = () => use(ListContext);
export const useToasts = () => use(ToastsContext);
export const useModal = () => use(ModalContext);
export const useInfiniteCanvas = () => use(InfiniteCanvasContext);

export const useInfiniteCanvasCursor = () => {
  const { subscribeCursor, getCursor } = use(InfiniteCanvasContext);

  return useSyncExternalStore(subscribeCursor, getCursor, getCursor);
};

export const useGraph = () => use(GraphContext);
export const useGraphNode = () => use(GraphNodeContext);

export const useGraphSelector = <T,>(
  keys: GraphStoreKey[],
  selector: (graph: GraphStore) => T,
): T | null => {
  const graph = use(GraphContext);
  const keysId = JSON.stringify(keys);
  const cache = useRef<{
    graph: GraphStore;
    keys: GraphStoreKey[];
    version: string;
    selector: typeof selector;
    value: T;
  } | null>(null);
  const stableKeys = useMemo<GraphStoreKey[]>(() => (
    JSON.parse(keysId)
  ), [keysId]);

  const subscribe = useCallback((listener: () => void) => (
    graph?.subscribe(stableKeys, listener) ?? (() => {})
  ), [graph, stableKeys]);

  const getSnapshot = useCallback(() => {
    if (!graph) {
      return null;
    }

    const version = stableKeys.map(key => graph.getVersion(key)).join(',');

    if (
      cache.current?.graph !== graph ||
      cache.current?.keys !== stableKeys ||
      cache.current?.version !== version ||
      cache.current?.selector !== selector
    ) {
      cache.current = {
        graph,
        keys: stableKeys,
        version,
        selector,
        value: selector(graph),
      };
    }

    return cache.current.value;
  }, [graph, stableKeys, selector]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
};

export const useGraphEdgeAnchors = ({
  source,
  sourceHandle,
  target,
  targetHandle,
}: GraphConnection): GraphEdgeAnchors => {
  const selector = useCallback((graph: GraphStore): GraphEdgeAnchors => ({
    source: graph.getAnchor(source, sourceHandle, 'source'),
    target: graph.getAnchor(target, targetHandle, 'target'),
  }), [source, sourceHandle, target, targetHandle]);

  return useGraphSelector(
    [`node:${source}`, `node:${target}`],
    selector,
  ) ?? { source: null, target: null };
};
