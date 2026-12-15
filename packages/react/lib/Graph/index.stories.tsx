import { type CSSProperties, useState } from 'react';

import * as InfiniteCanvas from '../InfiniteCanvas';
import * as TextField from '../TextField';
import Button from '../Button';
import * as Graph from '.';

export default { title: 'react/Graph' };

interface NodeData {
  id: string;
  x: number;
  y: number;
  title: string;
  inputs?: string[];
  outputs?: string[];
}

interface EdgeData extends Graph.GraphConnection {
  id: string;
}

const getEdgeId = ({
  source, sourceHandle, target, targetHandle,
}: Graph.GraphConnection) =>
  `${source}.${sourceHandle}->${target}.${targetHandle}`;

const INITIAL_NODES: NodeData[] = [
  { id: 'trigger', x: 0, y: 120, title: 'Page view', outputs: ['out'] },
  {
    id: 'condition',
    x: 300,
    y: 100,
    title: 'Is subscriber?',
    inputs: ['in'],
    outputs: ['yes', 'no'],
  },
  { id: 'content', x: 650, y: 0, title: 'Show content', inputs: ['in'] },
  { id: 'paywall', x: 650, y: 220, title: 'Show paywall', inputs: ['in'] },
];

const INITIAL_EDGES: EdgeData[] = [
  {
    source: 'trigger',
    sourceHandle: 'out',
    target: 'condition',
    targetHandle: 'in',
  },
  {
    source: 'condition',
    sourceHandle: 'yes',
    target: 'content',
    targetHandle: 'in',
  },
].map(e => ({ ...e, id: getEdgeId(e) }));

const handleStyle = (index: number, count: number) => ({
  top: `calc(${((index + 1) / (count + 1)) * 100}% - ` +
    'var(--handle-size, 10px) / 2)',
});

export const InsideInfiniteCanvas = () => {
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [edges, setEdges] = useState(INITIAL_EDGES);
  const [selected, setSelected] = useState<string | null>(null);

  const moveNode = (id: string, x: number, y: number) =>
    setNodes(n => n.map(node => node.id === id ? { ...node, x, y } : node));

  const onConnect = (connection: Graph.GraphConnection) => {
    const id = getEdgeId(connection);
    setEdges(e => e.some(edge => edge.id === id)
      ? e : [...e, { ...connection, id }]);
  };

  const removeSelected = () => {
    setEdges(e => e.filter(edge =>
      edge.id !== selected &&
      edge.source !== selected &&
      edge.target !== selected
    ));
    setNodes(n => n.filter(node => node.id !== selected));
    setSelected(null);
  };

  const addNode = () => {
    const id = `node-${Date.now()}`;
    setNodes(n => [
      ...n,
      {
        id,
        x: 300,
        y: 350,
        title: 'New step',
        inputs: ['in'],
        outputs: ['out'],
      },
    ]);
  };

  return (
    <InfiniteCanvas.Root
      className="fixed top-0 left-0 h-screen w-screen"
      background={{ pattern: 'dot' }}
      onClick={() => setSelected(null)}
      overlay={(
        <>
          <div
            className="absolute top-2 left-4 z-50 flex items-center gap-2"
            onClick={e => e.stopPropagation()}
          >
            <Button size="1" onClick={addNode}>Add node</Button>
            <Button
              size="1"
              variant="outline"
              disabled={!selected}
              onClick={removeSelected}
            >
              Remove selected
            </Button>
          </div>
          <div
            className="absolute right-8 bottom-8 z-50"
            onClick={e => e.stopPropagation()}
          >
            <InfiniteCanvas.Zoom />
          </div>
        </>
      )}
    >
      <Graph.Root
        onConnect={onConnect}
        isValidConnection={c => c.source !== c.target}
      >
        { nodes.map(node => (
          <Graph.Node
            key={node.id}
            id={node.id}
            x={node.x}
            y={node.y}
            step={10}
            selected={selected === node.id}
            onClick={e => {
              e.stopPropagation();
              setSelected(node.id);
            }}
            onMoveEnd={({ x, y }) => moveNode(node.id, x, y)}
          >
            <div className="font-medium">{ node.title }</div>
            <div className="text-xs text-muted-foreground">{ node.id }</div>

            { node.inputs?.map((input, i) => (
              <Graph.Handle
                key={input}
                id={input}
                type="target"
                style={handleStyle(i, node.inputs.length)}
              />
            )) }
            { node.outputs?.map((output, i) => (
              <Graph.Handle
                key={output}
                id={output}
                type="source"
                style={handleStyle(i, node.outputs.length)}
                title={output}
              />
            )) }
          </Graph.Node>
        )) }

        { edges.map(edge => (
          <Graph.Edge
            key={edge.id}
            { ...edge }
            arrow
            selected={selected === edge.id}
            label={edge.sourceHandle === 'yes' || edge.sourceHandle === 'no'
              ? edge.sourceHandle : undefined}
            onClick={e => {
              e.stopPropagation();
              setSelected(edge.id);
            }}
          />
        )) }
      </Graph.Root>
    </InfiniteCanvas.Root>
  );
};

export const Standalone = () => {
  const [connections, setConnections] = useState<Graph.GraphConnection[]>([]);

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">
        Graphs can be used without an InfiniteCanvas. Drag from a handle to
        another one to connect them.
      </p>
      <Graph.Root
        autoSize={false}
        className="h-[300px] w-[600px] rounded-lg border border-dashed"
        onConnect={c => setConnections(cs => [...cs, c])}
      >
        <Graph.Node id="a" x={40} y={40}>
          Node A
          <Graph.Handle type="source" />
        </Graph.Node>
        <Graph.Node id="b" x={340} y={160} dragHandle=".drag-handle">
          <div className="drag-handle cursor-grab font-medium">
            Node B (drag me here)
          </div>
          <TextField.Root
            data-nodrag
            size="1"
            className="mt-2"
            placeholder="Not draggable"
          />
          <Graph.Handle type="target" />
        </Graph.Node>
        <Graph.Node id="c" x={380} y={20} draggable={false}>
          Node C (fixed)
          <Graph.Handle type="target" position="top" />
        </Graph.Node>

        { connections.map(c => (
          <Graph.Edge key={getEdgeId(c)} { ...c } animated />
        )) }
      </Graph.Root>
    </div>
  );
};

export const CustomNodes = () => (
  <InfiniteCanvas.Root className="fixed top-0 left-0 h-screen w-screen">
    <Graph.Root>
      <Graph.Node asChild id="a" x={0} y={0}>
        <article className="flex flex-col gap-1">
          <span className="text-overline text-muted-foreground uppercase">
            Article
          </span>
          <span className="font-medium">Rendered with asChild</span>
          <Graph.Handle type="source" />
        </article>
      </Graph.Node>
      <Graph.Node id="b" x={320} y={60}>
        Target
        <Graph.Handle type="target" />
      </Graph.Node>
      <Graph.Edge source="a" target="b" arrow />
    </Graph.Root>
  </InfiniteCanvas.Root>
);

export const HandlesInsideContent = () => {
  const [options, setOptions] = useState([
    { id: 'first', label: 'First option' },
    { id: 'second', label: 'Second option' },
  ]);
  const [edges, setEdges] = useState<EdgeData[]>([
    { source: 'question', sourceHandle: 'first', target: 'yes' },
    { source: 'question', sourceHandle: 'second', target: 'no' },
  ].map(e => ({ ...e, id: getEdgeId(e) })));

  const onConnect = (connection: Graph.GraphConnection) => {
    const id = getEdgeId(connection);
    setEdges(e => e.some(edge => edge.id === id)
      ? e : [...e, { ...connection, id }]);
  };

  const addOption = () => {
    const id = `option-${options.length + 1}`;
    setOptions(o => [...o, { id, label: `Option ${o.length + 1}` }]);
  };

  return (
    <InfiniteCanvas.Root
      className="fixed top-0 left-0 h-screen w-screen"
      overlay={(
        <div className="absolute top-2 left-4 z-50 flex items-center gap-2">
          <Button size="1" onClick={addOption}>Add option</Button>
        </div>
      )}
    >
      <Graph.Root onConnect={onConnect}>
        <Graph.Node id="question" x={0} y={0} className="w-[260px]">
          <div className="font-medium">Card title</div>
          <p className="text-sm text-muted-foreground">
            Each option below has its own handle, placed at its own level.
          </p>

          { options.map(option => (
            <div key={option.id}>
              <hr className="-mx-4 my-2 border-border" />
              <div className="relative -mx-4 px-4 py-1">
                { option.label }
                <Graph.Handle id={option.id} type="source" />
              </div>
            </div>
          )) }
        </Graph.Node>

        <Graph.Node id="yes" x={400} y={-40}>
          Yes path
          <Graph.Handle type="target" />
        </Graph.Node>
        <Graph.Node id="no" x={400} y={120}>
          No path
          <Graph.Handle type="target" />
        </Graph.Node>

        { edges.map(edge => (
          <Graph.Edge key={edge.id} { ...edge } arrow />
        )) }
      </Graph.Root>
    </InfiniteCanvas.Root>
  );
};

export const EdgeTypes = () => {
  const types: Graph.GraphEdgeType[] = ['bezier', 'step', 'straight'];

  return (
    <InfiniteCanvas.Root className="fixed top-0 left-0 h-screen w-screen">
      <Graph.Root>
        { types.map((type, i) => (
          <Graph.Node key={`${type}-s`} id={`${type}-s`} x={0} y={i * 150}>
            { type }
            <Graph.Handle type="source" />
          </Graph.Node>
        )) }
        { types.map((type, i) => (
          <Graph.Node
            key={`${type}-t`}
            id={`${type}-t`}
            x={350}
            y={i * 150 + 60}
          >
            target
            <Graph.Handle type="target" position="top" />
          </Graph.Node>
        )) }
        { types.map(type => (
          <Graph.Edge
            key={type}
            type={type}
            source={`${type}-s`}
            target={`${type}-t`}
            label={type}
            arrow
          />
        )) }
      </Graph.Root>
    </InfiniteCanvas.Root>
  );
};

export const LineStyles = () => {
  const styles: Graph.GraphEdgeLineStyle[] = ['solid', 'dashed', 'dotted'];

  return (
    <InfiniteCanvas.Root className="fixed top-0 left-0 h-screen w-screen">
      <Graph.Root>
        { styles.map((lineStyle, i) => (
          <Graph.Node
            key={`${lineStyle}-s`}
            id={`${lineStyle}-s`}
            x={0}
            y={i * 100}
          >
            { lineStyle }
            <Graph.Handle type="source" />
          </Graph.Node>
        )) }
        { styles.map((lineStyle, i) => (
          <Graph.Node
            key={`${lineStyle}-t`}
            id={`${lineStyle}-t`}
            x={350}
            y={i * 100}
          >
            target
            <Graph.Handle type="target" />
          </Graph.Node>
        )) }
        { styles.map(lineStyle => (
          <Graph.Edge
            key={lineStyle}
            source={`${lineStyle}-s`}
            target={`${lineStyle}-t`}
            lineStyle={lineStyle}
            arrow
          />
        )) }

        <Graph.Node id="animated-s" x={0} y={300}>
          animated dotted
          <Graph.Handle type="source" />
        </Graph.Node>
        <Graph.Node id="animated-t" x={350} y={300}>
          target
          <Graph.Handle type="target" />
        </Graph.Node>
        <Graph.Edge
          source="animated-s"
          target="animated-t"
          lineStyle="dotted"
          animated
          arrow
        />

        <Graph.Node id="custom-s" x={0} y={400}>
          custom pattern
          <Graph.Handle type="source" />
        </Graph.Node>
        <Graph.Node id="custom-t" x={350} y={400}>
          target
          <Graph.Handle type="target" />
        </Graph.Node>
        <Graph.Edge
          source="custom-s"
          target="custom-t"
          arrow
          arrowSize={16}
          style={{
            '--stroke-dasharray': '12 3 2 3',
            '--stroke-width': 2,
            '--stroke-color': 'var(--color-info)',
          } as CSSProperties}
        />
      </Graph.Root>
    </InfiniteCanvas.Root>
  );
};
