import {
  type CSSProperties,
  type DragEvent,
  type SyntheticEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type {
  GraphConnectEndParams,
  GraphConnection,
  GraphHandleInfo,
  GraphPoint,
} from './store';
import type { GraphEdgeType } from './paths';
import type { GraphEdgeLineStyle } from './Edge';
import type { GraphApi } from './Root';
import * as InfiniteCanvas from '../InfiniteCanvas';
import * as TextField from '../TextField';
import { Plus, X } from '../icons';
import Button from '../Button';
import IconButton from '../IconButton';
import * as Graph from '.';

export default { title: 'react/Graph/Workflow Editor' };

type Kind = 'trigger' | 'condition' | 'action' | 'delay' | 'end';
type Status = 'running' | 'done';

interface Branch {
  id: string;
  label: string;
}

interface WorkflowNode {
  id: string;
  kind: Kind;
  x: number;
  y: number;
  title: string;
  description?: string;
  seconds?: number;
  branches?: Branch[];
}

interface WorkflowEdge extends GraphConnection {
  id: string;
  type: GraphEdgeType;
  lineStyle: GraphEdgeLineStyle;
}

type Selection = { type: 'node' | 'edge'; id: string } | null;

const KINDS: Record<Kind, {
  label: string;
  color: string;
  input: boolean;
  output: 'single' | 'branches' | 'none';
  defaults: Partial<WorkflowNode>;
}> = {
  trigger: {
    label: 'Trigger',
    color: 'var(--color-prism-violet)',
    input: false,
    output: 'single',
    defaults: { title: 'New trigger' },
  },
  condition: {
    label: 'Condition',
    color: 'var(--color-prism-orange)',
    input: true,
    output: 'branches',
    defaults: {
      title: 'New condition',
      branches: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }],
    },
  },
  action: {
    label: 'Action',
    color: 'var(--color-prism-green)',
    input: true,
    output: 'single',
    defaults: { title: 'New action', description: '' },
  },
  delay: {
    label: 'Delay',
    color: 'var(--color-prism-cyan)',
    input: true,
    output: 'single',
    defaults: { title: 'Wait', seconds: 5 },
  },
  end: {
    label: 'End',
    color: 'var(--color-prism-pink)',
    input: true,
    output: 'none',
    defaults: { title: 'End' },
  },
};

const uid = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 7)}`;

const createNode = (kind: Kind, { x, y }: GraphPoint): WorkflowNode => ({
  id: uid(kind),
  kind,
  x: Math.round(x / 10) * 10,
  y: Math.round(y / 10) * 10,
  ...structuredClone(KINDS[kind].defaults),
} as WorkflowNode);

const createEdge = (
  connection: GraphConnection,
  rest?: Partial<WorkflowEdge>,
): WorkflowEdge => ({
  id: `${connection.source}.${connection.sourceHandle}` +
    `->${connection.target}.${connection.targetHandle}`,
  type: 'bezier',
  lineStyle: 'solid',
  ...connection,
  ...rest,
});

const createsCycle = (edges: WorkflowEdge[], { source, target }: GraphConnection) => {
  const stack = [target];
  const seen = new Set<string>();

  while (stack.length) {
    const id = stack.pop();

    if (id === source) {
      return true;
    }

    if (!seen.has(id)) {
      seen.add(id);
      edges.filter(e => e.source === id).forEach(e => stack.push(e.target));
    }
  }

  return false;
};

const isOutputUsed = (
  edges: WorkflowEdge[],
  nodeId: string,
  handleId: string,
) => edges.some(e => e.source === nodeId && e.sourceHandle === handleId);

const COLUMN_WIDTH = 340;
const ROW_GAP = 40;

const estimateHeight = (node: WorkflowNode) =>
  80 +
  (node.kind === 'action' || node.kind === 'delay' ? 50 : 0) +
  (node.branches ? node.branches.length * 48 + 40 : 0);

const layout = (nodes: WorkflowNode[], edges: WorkflowEdge[]) => {
  const parents = new Map<string, WorkflowEdge[]>(
    nodes.map((n): [string, WorkflowEdge[]] => [n.id, []])
  );
  edges.forEach(e => parents.get(e.target)?.push(e));

  const depths = new Map<string, number>();

  const getDepth = (id: string, visiting = new Set<string>()): number => {
    if (depths.has(id)) {
      return depths.get(id);
    }

    if (visiting.has(id)) {
      return 0;
    }

    visiting.add(id);
    const incoming = parents.get(id) || [];
    const depth = incoming.length
      ? Math.max(...incoming.map(e => getDepth(e.source, visiting))) + 1
      : 0;
    depths.set(id, depth);

    return depth;
  };

  nodes.forEach(n => getDepth(n.id));

  const layers: WorkflowNode[][] = [];
  nodes.forEach(n => {
    const depth = depths.get(n.id);
    layers[depth] = [...layers[depth] || [], n];
  });

  const positions = new Map<string, GraphPoint>();
  const byId = new Map(nodes.map(n => [n.id, n]));

  const barycenter = (node: WorkflowNode) => {
    const incoming = parents.get(node.id) || [];

    if (!incoming.length) {
      return 0;
    }

    return incoming.reduce((sum, e) => {
      const parent = byId.get(e.source);
      const branchIndex = parent?.branches
        ?.findIndex(b => b.id === e.sourceHandle) ?? 0;

      return sum + (positions.get(e.source)?.y ?? 0) + branchIndex * 48;
    }, 0) / incoming.length;
  };

  layers.forEach((layer, depth) => {
    const sorted = [...layer || []].sort((a, b) => barycenter(a) - barycenter(b));
    const total = sorted.reduce((sum, n) => sum + estimateHeight(n), 0) +
      ROW_GAP * (sorted.length - 1);
    let y = -total / 2;

    sorted.forEach(n => {
      positions.set(n.id, {
        x: depth * COLUMN_WIDTH,
        y: Math.round(y / 10) * 10,
      });
      y += estimateHeight(n) + ROW_GAP;
    });
  });

  return nodes.map(n => ({ ...n, ...positions.get(n.id) }));
};

const node = (
  id: string,
  kind: Kind,
  rest: Partial<WorkflowNode> = {},
): WorkflowNode => ({
  ...createNode(kind, { x: 0, y: 0 }),
  id,
  ...rest,
});

const INITIAL_NODES: WorkflowNode[] = [
  node('start', 'trigger', { title: 'Article viewed' }),
  node('status', 'condition', {
    title: 'Reader status',
    branches: [
      { id: 'subscriber', label: 'Subscriber' },
      { id: 'registered', label: 'Registered' },
      { id: 'anonymous', label: 'Anonymous' },
    ],
  }),
  node('unlock', 'action', {
    title: 'Unlock content',
    description: 'Full article',
  }),
  node('wait', 'delay', { title: 'Let them read', seconds: 3 }),
  node('newsletter', 'action', {
    title: 'Newsletter form',
    description: 'Inline, after 3rd paragraph',
  }),
  node('quota', 'condition', {
    title: 'Articles read this month',
    branches: [
      { id: 'under', label: 'Less than 3' },
      { id: 'over', label: '3 or more' },
    ],
  }),
  node('free', 'action', { title: 'Free article', description: '' }),
  node('paywall', 'action', {
    title: 'Show paywall',
    description: 'Subscription offer',
  }),
  node('end', 'end'),
];

const link = (
  source: string,
  sourceHandle: string,
  target: string,
  rest?: Partial<WorkflowEdge>,
) => createEdge({ source, sourceHandle, target, targetHandle: 'in' }, rest);

const INITIAL_EDGES: WorkflowEdge[] = [
  link('start', 'out', 'status'),
  link('status', 'subscriber', 'unlock'),
  link('status', 'registered', 'wait'),
  link('status', 'anonymous', 'quota'),
  link('wait', 'out', 'newsletter', { lineStyle: 'dashed' }),
  link('quota', 'under', 'free', { type: 'step' }),
  link('quota', 'over', 'paywall', { type: 'step' }),
  link('unlock', 'out', 'end', { lineStyle: 'dotted' }),
  link('newsletter', 'out', 'end', { lineStyle: 'dotted' }),
  link('free', 'out', 'end', { lineStyle: 'dotted' }),
  link('paywall', 'out', 'end', { lineStyle: 'dotted' }),
];

const DRAG_TYPE = 'application/x-junipero-workflow-kind';

const stopPropagation = {
  onClick: (e: SyntheticEvent) => e.stopPropagation(),
  onMouseDown: (e: SyntheticEvent) => e.stopPropagation(),
};

const panelClassName = 'absolute z-50 flex flex-col rounded-lg border ' +
  'border-border bg-card p-4 text-card-foreground';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const NodeIdBadge = () => {
  const graphNode = Graph.useGraphNode();

  return (
    <span className="ml-auto font-mono text-[10px] text-muted-foreground">
      #{ graphNode?.id }
    </span>
  );
};

const KindDot = ({ kind }: { kind: Kind }) => (
  <span
    className="inline-block size-2 rounded-full"
    style={{ background: KINDS[kind].color }}
  />
);

interface WorkflowNodeViewProps {
  node: WorkflowNode;
  selected: boolean;
  status?: Status;
  onSelect: () => void;
  onMove: (position: GraphPoint) => void;
  onChange: (changes: Partial<WorkflowNode>) => void;
  onRemoveBranch: (branchId: string) => void;
}

const WorkflowNodeView = ({
  node,
  selected,
  status,
  onSelect,
  onMove,
  onChange,
  onRemoveBranch,
}: WorkflowNodeViewProps) => {
  const kind = KINDS[node.kind];

  return (
    <Graph.Node
      id={node.id}
      x={node.x}
      y={node.y}
      step={10}
      selected={selected}
      dragHandle=".workflow-node-header"
      className="w-[240px] overflow-visible !p-0"
      style={{
        ...status && {
          outline: `2px solid ${status === 'running'
            ? 'var(--color-warning)' : 'var(--color-success)'}`,
          outlineOffset: 3,
        },
      }}
      onClick={e => {
        e.stopPropagation();
        onSelect();
      }}
      onMoveEnd={onMove}
    >
      <div
        className={
          'workflow-node-header flex cursor-grab items-center gap-2 ' +
          'border-b border-border px-4 py-2'
        }
      >
        <KindDot kind={node.kind} />
        <span className="text-overline text-muted-foreground uppercase">
          { kind.label }
          { status === 'running' && ' · running' }
        </span>
        <NodeIdBadge />
      </div>

      <div className="px-4 py-2">
        <div className="leading-tight font-medium">{ node.title }</div>

        { node.kind === 'action' && (
          <TextField.Root
            size="1"
            className="nodrag mt-2 w-full"
            placeholder="Description"
            value={node.description}
            onValueChange={value => onChange({ description: `${value}` })}
          />
        ) }

        { node.kind === 'delay' && (
          <div className="nodrag mt-2 flex items-center gap-2 text-sm">
            <TextField.Root
              size="1"
              type="number"
              className="w-20"
              value={node.seconds}
              onValueChange={value => onChange({ seconds: Number(value) })}
            />
            seconds
          </div>
        ) }
      </div>

      { node.branches?.map(branch => (
        <div
          key={branch.id}
          className="relative flex items-center gap-2 border-t border-border px-4 py-1"
        >
          <TextField.Root
            size="1"
            className="nodrag min-w-0 flex-auto"
            value={branch.label}
            onValueChange={value => onChange({
              branches: node.branches.map(b => b.id === branch.id
                ? { ...b, label: `${value}` } : b),
            })}
          />
          <IconButton
            variant="ghost"
            size="1"
            className="nodrag"
            disabled={node.branches.length <= 1}
            aria-label="Remove branch"
            title="Remove branch"
            onClick={() => onRemoveBranch(branch.id)}
          >
            <X />
          </IconButton>
          <Graph.Handle id={branch.id} type="source" title={branch.label} />
        </div>
      )) }

      { node.branches && (
        <div className="border-t border-border px-2 py-1">
          <Button
            variant="ghost"
            size="1"
            className="nodrag"
            onClick={() => onChange({
              branches: [
                ...node.branches,
                {
                  id: uid('branch'),
                  label: `Branch ${node.branches.length + 1}`,
                },
              ],
            })}
          >
            <Plus />
            Add branch
          </Button>
        </div>
      ) }

      { kind.input && <Graph.Handle id="in" type="target" /> }
      { kind.output === 'single' && <Graph.Handle id="out" type="source" /> }
    </Graph.Node>
  );
};

interface ChoicesProps<T extends string> {
  label: string;
  options: T[];
  value: T;
  onChange: (value: T) => void;
}

const Choices = <T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoicesProps<T>) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-xs text-muted-foreground">{ label }</span>
    <div role="group" aria-label={label} className="flex gap-1">
      { options.map(option => (
        <Button
          key={option}
          size="1"
          variant={option === value ? 'secondary' : 'ghost'}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          { option }
        </Button>
      )) }
    </div>
  </div>
);

export const WorkflowEditor = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasApi = useRef<InfiniteCanvas.InfiniteCanvasApi>(null);
  const graphApi = useRef<GraphApi>(null);
  const runId = useRef(0);
  const lastConnectEnd = useRef(0);

  const [nodes, setNodes] = useState(() => (
    layout(INITIAL_NODES, INITIAL_EDGES)
  ));
  const [edges, setEdges] = useState(INITIAL_EDGES);
  const [selection, setSelection] = useState<Selection>(null);
  const [panning, setPanning] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [dropMenu, setDropMenu] = useState<{
    from: GraphHandleInfo;
    position: GraphPoint;
  } | null>(null);
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [traversed, setTraversed] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  const selectedNode = selection?.type === 'node'
    ? nodes.find(n => n.id === selection.id) : null;
  const selectedEdge = selection?.type === 'edge'
    ? edges.find(e => e.id === selection.id) : null;

  const branchLabels = useMemo(() => new Map(
    nodes.flatMap(n => (n.branches || [])
      .map(b => [`${n.id}.${b.id}`, b.label]))
  ), [nodes]);

  const updateNode = (id: string, changes: Partial<WorkflowNode>) =>
    setNodes(ns => ns.map(n => n.id === id ? { ...n, ...changes } : n));

  const updateEdge = (id: string, changes: Partial<WorkflowEdge>) =>
    setEdges(es => es.map(e => e.id === id ? { ...e, ...changes } : e));

  const removeNode = (id: string) => {
    setNodes(ns => ns.filter(n => n.id !== id));
    setEdges(es => es.filter(e => e.source !== id && e.target !== id));
    setSelection(null);
  };

  const removeEdge = (id: string) => {
    setEdges(es => es.filter(e => e.id !== id));
    setSelection(null);
  };

  const removeBranch = (nodeId: string, branchId: string) => {
    setNodes(ns => ns.map(n => n.id === nodeId
      ? { ...n, branches: n.branches.filter(b => b.id !== branchId) } : n));
    setEdges(es => es.filter(e =>
      !(e.source === nodeId && e.sourceHandle === branchId)));
  };

  const addNode = (
    kind: Kind,
    position: GraphPoint,
    connectTo?: GraphHandleInfo,
  ) => {
    const newNode = createNode(kind, position);
    setNodes(ns => [...ns, newNode]);
    setSelection({ type: 'node', id: newNode.id });

    if (connectTo) {
      setEdges(es => [...es, createEdge(connectTo.type === 'source'
        ? {
          source: connectTo.nodeId,
          sourceHandle: connectTo.handleId,
          target: newNode.id,
          targetHandle: 'in',
        }
        : {
          source: newNode.id,
          sourceHandle: 'out',
          target: connectTo.nodeId,
          targetHandle: connectTo.handleId,
        })]);
    }
  };

  const getViewCenter = () => {
    const rect = canvasRef.current?.getBoundingClientRect();

    return rect
      ? graphApi.current.toGraphPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      )
      : { x: 0, y: 0 };
  };

  const tidyUp = () => {
    setNodes(ns => layout(ns, edges));
    setTimeout(() => canvasApi.current?.fitIntoView(400), 50);
  };

  const isValidConnection = (c: GraphConnection) =>
    c.source !== c.target &&
    !isOutputUsed(edges, c.source, c.sourceHandle) &&
    !createsCycle(edges, c);

  const onConnect = (c: GraphConnection) => {
    setEdges(es => [...es, createEdge(c)]);
  };

  const onConnectEnd = ({
    from,
    to,
    connection,
    position,
    cancelled,
  }: GraphConnectEndParams) => {
    setHint(null);
    lastConnectEnd.current = Date.now();

    if (
      !cancelled && !connection && !to &&
      !(
        from.type === 'source' &&
        isOutputUsed(edges, from.nodeId, from.handleId)
      )
    ) {
      setDropMenu({ from, position });
    }
  };

  const stop = () => {
    runId.current++;
    setRunning(false);
  };

  const run = async () => {
    const id = ++runId.current;
    const snapshot = { nodes, edges };
    const isCancelled = () => runId.current !== id;
    let current = snapshot.nodes.find(n => n.kind === 'trigger');

    setRunning(true);
    setStatuses({});
    setTraversed([]);

    while (current && !isCancelled()) {
      const nodeId = current.id;
      setStatuses(s => ({ ...s, [nodeId]: 'running' }));
      canvasApi.current?.panTo(
        current.x + 120,
        current.y + estimateHeight(current) / 2,
        400,
      );
      await wait(current.kind === 'delay'
        ? Math.min(current.seconds || 0, 5) * 300 + 400
        : 800);

      if (isCancelled()) {
        break;
      }

      setStatuses(s => ({ ...s, [nodeId]: 'done' }));

      const outgoing = snapshot.edges.filter(e => e.source === nodeId);
      const next = outgoing[Math.floor(Math.random() * outgoing.length)];

      if (!next) {
        break;
      }

      setTraversed(t => [...t, next.id]);
      await wait(400);
      current = snapshot.nodes.find(n => n.id === next.target);
    }

    if (!isCancelled()) {
      setRunning(false);
    }
  };

  useEffect(() => () => {
    runId.current++;
  }, []);

  useEffect(() => {
    const isTyping = (e: KeyboardEvent) =>
      (e.target as Element)?.closest?.('input, textarea, [contenteditable]');

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e)) {
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        setPanning(true);
      } else if (e.key === 'Escape') {
        setSelection(null);
        setDropMenu(null);
      } else if (
        (e.key === 'Delete' || e.key === 'Backspace') && selection
      ) {
        if (selection.type === 'node') {
          removeNode(selection.id);
        } else {
          removeEdge(selection.id);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setPanning(false);
      }
    };

    globalThis.addEventListener('keydown', onKeyDown);
    globalThis.addEventListener('keyup', onKeyUp);

    return () => {
      globalThis.removeEventListener('keydown', onKeyDown);
      globalThis.removeEventListener('keyup', onKeyUp);
    };
  });

  const onDragOver = (e: DragEvent) => {
    if (e.dataTransfer.types.includes(DRAG_TYPE)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const onDrop = (e: DragEvent) => {
    const kind = e.dataTransfer.getData(DRAG_TYPE) as Kind;

    if (!kind) {
      return;
    }

    e.preventDefault();
    const point = graphApi.current.toGraphPoint(e.clientX, e.clientY);
    addNode(kind, { x: point.x - 120, y: point.y - 20 });
  };

  const dropMenuStyle = (): CSSProperties => {
    const { zoom = 1, offsetX = 0, offsetY = 0 } = canvasApi.current || {};

    return {
      left: dropMenu.position.x * zoom + offsetX,
      top: dropMenu.position.y * zoom + offsetY,
    };
  };

  const dropMenuKinds = (Object.keys(KINDS) as Kind[]).filter(kind =>
    dropMenu?.from.type === 'source'
      ? KINDS[kind].input
      : KINDS[kind].output === 'single'
  );

  return (
    <InfiniteCanvas.Root
      ref={canvasRef}
      apiRef={canvasApi}
      className="fixed top-0 left-0 h-screen w-screen bg-background"
      background={{ pattern: 'dot', gap: 20 }}
      cursorMode={panning ? 'pan' : 'default'}
      padding={{ left: 220, right: 300, top: 60 }}
      centerMargin={60}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onClick={() => {
        if (Date.now() - lastConnectEnd.current < 100) {
          return;
        }

        setSelection(null);
        setDropMenu(null);
      }}
      overlay={(
        <>
          <div
            { ...stopPropagation }
            className="absolute top-3 left-1/2 z-50 flex -translate-x-1/2 gap-2"
          >
            { running ? (
              <Button size="1" variant="destructive" onClick={stop}>
                Stop
              </Button>
            ) : (
              <Button size="1" onClick={run}>Run</Button>
            ) }
            <Button size="1" variant="outline" onClick={tidyUp}>
              Tidy up
            </Button>
            <Button
              size="1"
              variant="outline"
              onClick={() => canvasApi.current?.fitIntoView(400)}
            >
              Fit
            </Button>
            <Button
              size="1"
              variant={panning ? 'secondary' : 'outline'}
              aria-pressed={panning}
              onClick={() => setPanning(p => !p)}
            >
              Pan (hold space)
            </Button>
            <Button
              size="1"
              variant="outline"
              onClick={() => {
                stop();
                setNodes(layout(INITIAL_NODES, INITIAL_EDGES));
                setEdges(INITIAL_EDGES);
                setStatuses({});
                setTraversed([]);
                setSelection(null);
              }}
            >
              Reset
            </Button>
          </div>

          <div
            { ...stopPropagation }
            className={panelClassName + ' top-3 bottom-3 left-3 w-[200px] gap-2'}
          >
            <div className="font-medium">Blocks</div>
            <div className="mb-2 text-xs text-muted-foreground">
              Drag onto the canvas, or click to add at the center.
            </div>
            { (Object.keys(KINDS) as Kind[]).map(kind => (
              <div
                key={kind}
                draggable
                className={
                  'flex cursor-grab items-center gap-2 rounded-md border ' +
                  'border-border px-3 py-2 text-sm select-none ' +
                  'hover:bg-accent'
                }
                onDragStart={e => {
                  e.dataTransfer.setData(DRAG_TYPE, kind);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => {
                  const center = getViewCenter();
                  addNode(kind, { x: center.x - 120, y: center.y - 40 });
                }}
              >
                <KindDot kind={kind} />
                { KINDS[kind].label }
              </div>
            )) }

            <div
              className="mt-auto flex flex-col gap-1 text-xs text-muted-foreground"
            >
              <div>{ nodes.length } nodes · { edges.length } edges</div>
              <div>Del: remove selection · Esc: deselect</div>
            </div>
          </div>

          <div
            { ...stopPropagation }
            className={
              panelClassName + ' top-3 right-3 bottom-3 w-[280px] gap-3 ' +
              'overflow-auto'
            }
          >
            { selectedNode ? (
              <>
                <div className="font-medium">
                  { KINDS[selectedNode.kind].label }
                  <span className="ml-2 font-mono text-xs text-muted-foreground">
                    #{ selectedNode.id }
                  </span>
                </div>
                <TextField.Root
                  placeholder="Title"
                  value={selectedNode.title}
                  onValueChange={value =>
                    updateNode(selectedNode.id, { title: `${value}` })}
                />
                <div className="text-sm text-muted-foreground">
                  { edges.filter(e => e.target === selectedNode.id).length }
                  {' '}incoming ·{' '}
                  { edges.filter(e => e.source === selectedNode.id).length }
                  {' '}outgoing
                </div>
                <div className="text-sm text-muted-foreground">
                  Position: { selectedNode.x }, { selectedNode.y }
                </div>
                <div className="flex gap-2">
                  <Button
                    size="1"
                    variant="outline"
                    onClick={() => {
                      const elmt = canvasRef.current
                        ?.querySelector<HTMLElement>(
                          `[data-slot="graph-node"]` +
                          `[data-node-id="${selectedNode.id}"]`
                        );
                      canvasApi.current?.centerOn(elmt, 400);
                    }}
                  >
                    Center
                  </Button>
                  <Button
                    size="1"
                    variant="destructive"
                    onClick={() => removeNode(selectedNode.id)}
                  >
                    Delete
                  </Button>
                </div>
              </>
            ) : selectedEdge ? (
              <>
                <div className="font-medium">Edge</div>
                <div className="font-mono text-sm text-muted-foreground">
                  { selectedEdge.source }.{ selectedEdge.sourceHandle }
                  <br />
                  → { selectedEdge.target }.{ selectedEdge.targetHandle }
                </div>
                <Choices<GraphEdgeType>
                  label="Type"
                  options={['bezier', 'step', 'straight']}
                  value={selectedEdge.type}
                  onChange={type => updateEdge(selectedEdge.id, { type })}
                />
                <Choices<GraphEdgeLineStyle>
                  label="Line style"
                  options={['solid', 'dashed', 'dotted']}
                  value={selectedEdge.lineStyle}
                  onChange={lineStyle => updateEdge(selectedEdge.id, {
                    lineStyle,
                  })}
                />
                <Button
                  size="1"
                  variant="destructive"
                  onClick={() => removeEdge(selectedEdge.id)}
                >
                  Delete
                </Button>
              </>
            ) : (
              <>
                <div className="font-medium">Workflow editor</div>
                <ul
                  className={
                    'flex list-disc flex-col gap-1 pl-4 text-sm ' +
                    'text-muted-foreground'
                  }
                >
                  <li>Drag nodes by their header</li>
                  <li>Drag from a handle to another one to connect them</li>
                  <li>
                    Release a connection on empty space to create a new,
                    already connected, node
                  </li>
                  <li>
                    Outputs accept a single edge, inputs accept many, and
                    loops are refused
                  </li>
                  <li>Click a node or an edge to edit it</li>
                  <li>Run to simulate a reader going through the flow</li>
                </ul>
              </>
            ) }
          </div>

          { hint && (
            <div
              className={
                'pointer-events-none absolute bottom-6 left-1/2 z-50 ' +
                '-translate-x-1/2 rounded-full border border-border ' +
                'bg-popover px-3 py-1 text-sm text-popover-foreground ' +
                'shadow-popover'
              }
            >
              { hint }
            </div>
          ) }

          { dropMenu && (
            <div
              { ...stopPropagation }
              role="menu"
              className={
                'absolute z-50 flex min-w-40 flex-col rounded-lg border ' +
                'border-border bg-popover p-1 text-popover-foreground ' +
                'shadow-popover'
              }
              style={dropMenuStyle()}
            >
              <div className="px-2 py-1 text-xs text-muted-foreground">
                Add a connected block
              </div>
              { dropMenuKinds.map(kind => (
                <button
                  key={kind}
                  type="button"
                  role="menuitem"
                  className={
                    'flex h-8 items-center gap-2 rounded-md px-2 text-left ' +
                    'text-sm outline-none hover:bg-accent focus-visible:bg-accent'
                  }
                  onClick={() => {
                    const { from, position } = dropMenu;
                    addNode(kind, {
                      x: from.type === 'source'
                        ? position.x + 20
                        : position.x - 260,
                      y: position.y - 20,
                    }, from);
                    setDropMenu(null);
                  }}
                >
                  <KindDot kind={kind} />
                  { KINDS[kind].label }
                </button>
              )) }
            </div>
          ) }

          <div
            { ...stopPropagation }
            className="absolute right-[312px] bottom-6 z-50"
          >
            <InfiniteCanvas.Zoom />
          </div>
        </>
      )}
    >
      <Graph.Root
        apiRef={graphApi}
        isValidConnection={isValidConnection}
        onConnect={onConnect}
        onConnectStart={from => {
          setDropMenu(null);
          setHint(from.type === 'source'
            ? 'Release on an input, or on empty space to add a block'
            : 'Release on an output, or on empty space to add a block');
        }}
        onConnectEnd={onConnectEnd}
      >
        { nodes.map(n => (
          <WorkflowNodeView
            key={n.id}
            node={n}
            status={statuses[n.id]}
            selected={selection?.type === 'node' && selection.id === n.id}
            onSelect={() => setSelection({ type: 'node', id: n.id })}
            onMove={({ x, y }) => updateNode(n.id, { x, y })}
            onChange={changes => updateNode(n.id, changes)}
            onRemoveBranch={branchId => removeBranch(n.id, branchId)}
          />
        )) }

        { edges.map(edge => {
          const isSelected = selection?.type === 'edge' &&
            selection.id === edge.id;
          const isRelated = selection?.type === 'node' &&
            (edge.source === selection.id || edge.target === selection.id);
          const isTraversed = traversed.includes(edge.id);
          const branchLabel = branchLabels
            .get(`${edge.source}.${edge.sourceHandle}`);

          return (
            <Graph.Edge
              key={edge.id}
              source={edge.source}
              sourceHandle={edge.sourceHandle}
              target={edge.target}
              targetHandle={edge.targetHandle}
              type={edge.type}
              lineStyle={edge.lineStyle}
              selected={isSelected || isRelated}
              animated={isTraversed}
              arrow
              arrowSize={12}
              style={isTraversed ? {
                '--stroke-color': 'var(--color-success)',
                '--stroke-width': 2.5,
              } as CSSProperties : undefined}
              label={(branchLabel || isSelected) && (
                <span className="flex items-center gap-1">
                  { branchLabel }
                  { isSelected && (
                    <button
                      type="button"
                      className={
                        'inline-flex text-muted-foreground ' +
                        'hover:text-foreground'
                      }
                      aria-label="Delete edge"
                      title="Delete edge"
                      onClick={e => {
                        e.stopPropagation();
                        removeEdge(edge.id);
                      }}
                    >
                      <X size={12} />
                    </button>
                  ) }
                </span>
              )}
              onClick={e => {
                e.stopPropagation();
                setDropMenu(null);
                setSelection({ type: 'edge', id: edge.id });
              }}
            />
          );
        }) }
      </Graph.Root>
    </InfiniteCanvas.Root>
  );
};
