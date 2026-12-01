export declare type GraphHandleType = 'source' | 'target';

export declare type GraphHandlePosition =
  | 'top'
  | 'right'
  | 'bottom'
  | 'left';

export declare type GraphStoreKey =
  | 'nodes'
  | 'connection'
  | 'connection:cursor'
  | `node:${string}`;

export declare interface GraphPoint {
  x: number;
  y: number;
}

export declare interface GraphAnchor extends GraphPoint {
  position: GraphHandlePosition;
  /** Bounding box of the anchor's node, used to route edges around it */
  node?: GraphBounds;
}

export declare interface GraphBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export declare interface GraphBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export declare interface GraphEdgeAnchors {
  source: GraphAnchor | null;
  target: GraphAnchor | null;
}

export declare interface GraphConnection {
  source: string;
  sourceHandle?: string;
  target: string;
  targetHandle?: string;
}

export declare interface GraphHandleInfo {
  nodeId: string;
  handleId: string;
  type: GraphHandleType;
}

export declare interface GraphConnectEndParams {
  from: GraphHandleInfo;
  to: GraphHandleInfo | null;
  /** Normalized connection, only set if it was valid and accepted */
  connection: GraphConnection | null;
  /** Pointer position (in graph coordinates) when the connection ended */
  position: GraphPoint;
  /** Whether the connection was aborted (Escape, pointer cancel, ...) */
  cancelled: boolean;
}

export declare interface GraphNodeEntry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export declare interface GraphHandleEntry {
  type: GraphHandleType;
  position: GraphHandlePosition;
  connectable: boolean;
  /** Center of the handle, relative to its node's top-left corner */
  x: number;
  y: number;
  width: number;
  height: number;
  measure: () => GraphHandleBox;
}

export declare interface GraphHandleBox extends GraphPoint {
  width: number;
  height: number;
}

export declare interface GraphPendingConnection {
  from: GraphHandleInfo;
  hovered: GraphHandleInfo | null;
  hoveredValid: boolean;
  /** Pointer dragging the connection, unset when it was started by keyboard */
  pointerId?: number;
}

export declare interface GraphStoreOptions {
  toGraphPoint: (clientX: number, clientY: number) => GraphPoint;
  connectionRadius?: number;
  onConnect?: (connection: GraphConnection) => void;
  onConnectStart?: (from: GraphHandleInfo) => void;
  onConnectEnd?: (params: GraphConnectEndParams) => void;
  isValidConnection?: (connection: GraphConnection) => boolean;
}

export class GraphStore {
  nodes = new Map<string, GraphNodeEntry>();
  handles = new Map<string, Map<string, GraphHandleEntry>>();
  connection: GraphPendingConnection | null = null;
  cursor: GraphPoint = { x: 0, y: 0 };
  options: GraphStoreOptions = {
    toGraphPoint: (x, y) => ({ x, y }),
  };

  private _listeners = new Map<GraphStoreKey, Set<() => void>>();
  private _versions = new Map<GraphStoreKey, number>();

  subscribe (keys: GraphStoreKey[], listener: () => void) {
    keys.forEach(key => {
      if (!this._listeners.has(key)) {
        this._listeners.set(key, new Set());
      }

      this._listeners.get(key).add(listener);
    });

    return () => {
      keys.forEach(key => {
        this._listeners.get(key)?.delete(listener);
      });
    };
  }

  getVersion (key: GraphStoreKey) {
    return this._versions.get(key) ?? 0;
  }

  emit (...keys: GraphStoreKey[]) {
    keys.forEach(key => {
      this._versions.set(key, this.getVersion(key) + 1);
      this._listeners.get(key)?.forEach(listener => listener());
    });
  }

  setNode (id: string, entry: Partial<GraphNodeEntry>) {
    const prev = this.nodes.get(id);
    const next = { x: 0, y: 0, width: 0, height: 0, ...prev, ...entry };

    if (
      prev &&
      prev.x === next.x && prev.y === next.y &&
      prev.width === next.width && prev.height === next.height
    ) {
      return;
    }

    this.nodes.set(id, next);
    this.emit(`node:${id}`, 'nodes');
  }

  removeNode (id: string) {
    if (this.nodes.delete(id)) {
      this.emit(`node:${id}`, 'nodes');
    }
  }

  getBounds (): GraphBounds {
    if (!this.nodes.size) {
      return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
    }

    return Array.from(this.nodes.values()).reduce((bounds, node) => ({
      minX: Math.min(bounds.minX, node.x),
      minY: Math.min(bounds.minY, node.y),
      maxX: Math.max(bounds.maxX, node.x + node.width),
      maxY: Math.max(bounds.maxY, node.y + node.height),
    }), {
      minX: Infinity,
      minY: Infinity,
      maxX: -Infinity,
      maxY: -Infinity,
    });
  }

  setHandle (
    nodeId: string,
    handleId: string,
    entry: Omit<GraphHandleEntry, keyof GraphHandleBox>,
  ) {
    if (!this.handles.has(nodeId)) {
      this.handles.set(nodeId, new Map());
    }

    this.handles.get(nodeId).set(handleId, { ...entry, ...entry.measure() });
    this.emit(`node:${nodeId}`);
  }

  removeHandle (nodeId: string, handleId: string) {
    if (!this.handles.get(nodeId)?.delete(handleId)) {
      return;
    }

    const { from, hovered } = this.connection ?? {};

    if (from?.nodeId === nodeId && from?.handleId === handleId) {
      this.cancelConnection();
    } else if (hovered?.nodeId === nodeId && hovered?.handleId === handleId) {
      this.hoverHandle(null);
    }

    this.emit(`node:${nodeId}`);
  }

  updateHandleBox (handle: GraphHandleEntry) {
    const box = handle.measure();

    if (
      box.x === handle.x && box.y === handle.y &&
      box.width === handle.width && box.height === handle.height
    ) {
      return false;
    }

    Object.assign(handle, box);

    return true;
  }

  measureHandle (nodeId: string, handleId: string) {
    const handle = this.handles.get(nodeId)?.get(handleId);

    if (handle && this.updateHandleBox(handle)) {
      this.emit(`node:${nodeId}`);
    }
  }

  measureHandles (nodeId: string) {
    const changed = Array.from(this.handles.get(nodeId)?.values() ?? [])
      .map(handle => this.updateHandleBox(handle))
      .some(Boolean);

    if (changed) {
      this.emit(`node:${nodeId}`);
    }
  }

  getAnchor (
    nodeId: string,
    handleId: string | undefined,
    type: GraphHandleType,
  ): GraphAnchor | null {
    const node = this.nodes.get(nodeId);

    if (!node) {
      return null;
    }

    const handles = this.handles.get(nodeId);
    const handle = handleId
      ? handles?.get(handleId)
      : Array.from(handles?.values() || []).find(h => h.type === type);
    const bounds = {
      minX: node.x,
      minY: node.y,
      maxX: node.x + node.width,
      maxY: node.y + node.height,
    };

    if (handle) {
      return {
        x: node.x + handle.x,
        y: node.y + handle.y,
        position: handle.position,
        node: bounds,
      };
    }

    return {
      x: type === 'source' ? node.x + node.width : node.x,
      y: node.y + node.height / 2,
      position: type === 'source' ? 'right' : 'left',
      node: bounds,
    };
  }

  getConnection (
    from: GraphHandleInfo,
    to: GraphHandleInfo | null,
  ): GraphConnection | null {
    const fromHandle = this.handles.get(from.nodeId)?.get(from.handleId);
    const toHandle = to && this.handles.get(to.nodeId)?.get(to.handleId);

    if (
      !fromHandle?.connectable ||
      !toHandle?.connectable ||
      !this.nodes.has(from.nodeId) ||
      !this.nodes.has(to.nodeId) ||
      to.type === from.type ||
      (to.nodeId === from.nodeId && to.handleId === from.handleId)
    ) {
      return null;
    }

    const [source, target] = from.type === 'source' ? [from, to] : [to, from];
    const connection = {
      source: source.nodeId,
      sourceHandle: source.handleId,
      target: target.nodeId,
      targetHandle: target.handleId,
    };

    return this.options.isValidConnection?.(connection) === false
      ? null
      : connection;
  }

  startConnection (
    from: GraphHandleInfo,
    cursor: GraphPoint,
    pointerId?: number,
  ) {
    this.cancelConnection();
    this.connection = { from, hovered: null, hoveredValid: false, pointerId };
    this.cursor = cursor;
    this.options.onConnectStart?.(from);
    this.emit('connection', 'connection:cursor');
  }

  findClosestHandle (cursor: GraphPoint): GraphHandleInfo | null {
    const from = this.connection?.from;
    const radius = this.options.connectionRadius ?? 0;
    let closest: { info: GraphHandleInfo; distance: number; valid: boolean };

    this.handles.forEach((handles, nodeId) => {
      const node = this.nodes.get(nodeId);

      if (!node) {
        return;
      }

      handles.forEach((handle, handleId) => {
        if (from?.nodeId === nodeId && from?.handleId === handleId) {
          return;
        }

        const distance = Math.hypot(
          Math.max(Math.abs(cursor.x - node.x - handle.x) - handle.width / 2, 0),
          Math.max(Math.abs(cursor.y - node.y - handle.y) - handle.height / 2, 0),
        );

        if (distance > radius) {
          return;
        }

        const info = { nodeId, handleId, type: handle.type };
        const valid = !from || !!this.getConnection(from, info);

        if (
          !closest ||
          (valid && !closest.valid) ||
          (valid === closest.valid && distance < closest.distance)
        ) {
          closest = { info, distance, valid };
        }
      });
    });

    return closest?.info ?? null;
  }

  moveConnection (
    cursor: GraphPoint,
    handle: GraphHandleInfo | null = this.findClosestHandle(cursor),
  ) {
    if (!this.connection) {
      return;
    }

    this.cursor = cursor;
    this.hoverHandle(handle);
    this.emit('connection:cursor');
  }

  hoverHandle (handle: GraphHandleInfo | null) {
    const hovered = this.connection?.hovered;

    if (
      !this.connection ||
      (hovered?.nodeId === handle?.nodeId &&
        hovered?.handleId === handle?.handleId)
    ) {
      return;
    }

    this.connection = {
      ...this.connection,
      hovered: handle,
      hoveredValid: !!this.getConnection(this.connection.from, handle),
    };
    this.emit('connection');
  }

  endConnection (
    cursor: GraphPoint,
    handle: GraphHandleInfo | null = this.findClosestHandle(cursor),
  ) {
    if (!this.connection) {
      return;
    }

    this.hoverHandle(handle);

    const { from, hovered } = this.connection;
    const connection = this.getConnection(from, hovered);

    this.clearConnection();

    if (connection) {
      this.options.onConnect?.(connection);
    }

    this.options.onConnectEnd?.({
      from,
      to: hovered,
      connection,
      position: cursor,
      cancelled: false,
    });
  }

  cancelConnection () {
    if (!this.connection) {
      return;
    }

    const { from } = this.connection;

    this.clearConnection();
    this.options.onConnectEnd?.({
      from,
      to: null,
      connection: null,
      position: this.cursor,
      cancelled: true,
    });
  }

  clearConnection () {
    this.connection = null;
    this.emit('connection', 'connection:cursor');
  }
}
