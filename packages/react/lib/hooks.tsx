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

    const prev = cache.current;

    if (
      prev?.graph === graph &&
      prev?.keys === stableKeys &&
      prev?.version === version &&
      prev?.selector === selector
    ) {
      return prev;
    }

    const value = selector(graph);
    const isSamePrimitive = !!prev && Object.is(prev.value, value) &&
      (value === null || (typeof value !== 'object' && typeof value !== 'function'));

    if (isSamePrimitive) {
      return Object.assign(prev, { graph, keys: stableKeys, version, selector });
    }

    cache.current = { graph, keys: stableKeys, version, selector, value };

    return cache.current;
  }, [graph, stableKeys, selector]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)?.value ?? null;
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
