import { createContext, use, useSyncExternalStore } from 'react';

import type { InfiniteCanvasCursorMode, InfiniteCanvasView } from './Root';

export declare interface InfiniteCanvasContextType {
  cursorMode: InfiniteCanvasCursorMode;
  globalEventsTarget: EventTarget;
  zoom: number;
  offsetX: number;
  offsetY: number;
  subscribeCursor: (listener: () => void) => () => void;
  getCursor: () => { x: number; y: number };
  getRoot: () => HTMLDivElement | null;
  getContent: () => HTMLDivElement | null;
  getView: () => InfiniteCanvasView;
  fitIntoView: (transitionDuration?: number) => Promise<void>;
  setZoom: (newZoom: number, transitionDuration?: number) => Promise<void>;
  panTo: (x: number, y: number, transitionDuration?: number) => Promise<void>;
  zoomIn: (transitionDuration?: number) => Promise<void>;
  zoomOut: (transitionDuration?: number) => Promise<void>;
  panAndZoomTo: (
    x: number,
    y: number,
    zoom: number,
    transitionDuration?: number
  ) => Promise<void>;
  centerOn: (
    elmt: HTMLElement,
    transitionDuration?: number
  ) => Promise<void>;
}

export const InfiniteCanvasContext = createContext<InfiniteCanvasContextType>({
  cursorMode: 'default',
  globalEventsTarget: globalThis,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  subscribeCursor: () => () => {},
  getCursor: () => ({ x: 0, y: 0 }),
  getRoot: () => null,
  getContent: () => null,
  getView: () => ({ zoom: 1, offsetX: 0, offsetY: 0 }),
  fitIntoView: async () => {},
  setZoom: async () => {},
  panTo: async () => {},
  zoomIn: async () => {},
  zoomOut: async () => {},
  panAndZoomTo: async () => {},
  centerOn: async () => {},
});

export const useInfiniteCanvas = () => use(InfiniteCanvasContext);

export const useInfiniteCanvasCursor = () => {
  const { subscribeCursor, getCursor } = use(InfiniteCanvasContext);

  return useSyncExternalStore(subscribeCursor, getCursor, getCursor);
};
