import { createRef, useCallback } from 'react';
import { act, fireEvent, render } from '@testing-library/react';

import {
  type GraphApi,
  type GraphStore,
  Edge,
  Handle,
  Node,
  Root,
  getBezierPath,
  getStepPath,
  getStraightPath,
  useGraph,
  useGraphNode,
  useGraphSelector,
} from '.';

const pointer = { pointerId: 1, button: 0 };

describe('<Graph.Root />', () => {
  it('should render a graph with nodes, handles & edges', () => {
    const { container, unmount } = render(
      <Root>
        <Node id="a" x={0} y={0}>
          A
          <Handle type="source" />
        </Node>
        <Node id="b" x={200} y={100}>
          B
          <Handle type="target" />
        </Node>
        <Edge source="a" target="b" label="a to b" arrow />
      </Root>
    );

    expect(container).toMatchSnapshot();
    expect(container.querySelectorAll('[data-slot="graph-node"]').length).toBe(2);
    expect(container.querySelectorAll('[data-slot="graph-handle"]').length).toBe(2);
    expect(container.querySelector('[data-slot="graph-edge-path"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="graph-edge-label"]').textContent)
      .toBe('a to b');
    unmount();
  });

  it('should allow to customize the arrow size', () => {
    const { container, unmount } = render(
      <Root>
        <Node id="a" />
        <Node id="b" />
        <Edge source="a" target="b" arrow arrowSize={20} />
      </Root>
    );

    const marker = container.querySelector('[data-slot="graph-edge-arrow"]');
    expect(marker.getAttribute('markerWidth')).toBe('20');
    expect(marker.getAttribute('markerHeight')).toBe('20');
    expect(marker.getAttribute('viewBox')).toBe('0 0 10 10');
    unmount();
  });

  it('should apply line styles to edges', () => {
    const { container, unmount } = render(
      <Root>
        <Node id="a" />
        <Node id="b" />
        <Edge source="a" target="b" />
        <Edge source="a" target="b" lineStyle="dashed" />
        <Edge source="a" target="b" lineStyle="dotted" />
      </Root>
    );

    const edges = container.querySelectorAll('[data-slot="graph-edge"]');
    expect(edges[0].getAttribute('data-line-style')).toBe('solid');
    expect(edges[1].getAttribute('data-line-style')).toBe('dashed');
    expect(edges[2].getAttribute('data-line-style')).toBe('dotted');
    unmount();
  });

  it('should not render an edge if one of its nodes is missing', () => {
    const { container, unmount } = render(
      <Root>
        <Node id="a" />
        <Edge source="a" target="missing" />
      </Root>
    );

    expect(container.querySelector('[data-slot="graph-edge"]')).toBeFalsy();
    unmount();
  });

  it('should register nodes into the graph store and compute bounds', () => {
    const ref = createRef<HTMLDivElement>();
    const api = createRef<GraphApi>();
    const { unmount } = render(
      <Root ref={ref} apiRef={api}>
        <Node id="a" x={-50} y={20} />
        <Node id="b" x={300} y={150} />
      </Root>
    );

    expect(api.current.store.nodes.get('a')).toMatchObject({ x: -50, y: 20 });
    expect(api.current.getBounds()).toMatchObject({
      minX: -50,
      minY: 20,
      maxX: 300,
      maxY: 150,
    });
    expect(ref.current.style.left).toBe('-50px');
    expect((ref.current.firstChild as HTMLElement).style.left).toBe('50px');
    unmount();
  });

  it('should move a node and snap it to the given step', () => {
    const onMoveStart = vi.fn();
    const onMove = vi.fn();
    const onMoveEnd = vi.fn();
    const { container, unmount } = render(
      <Root>
        <Node
          id="a"
          x={10}
          y={10}
          step={10}
          onMoveStart={onMoveStart}
          onMove={onMove}
          onMoveEnd={onMoveEnd}
        >
          A
        </Node>
      </Root>
    );

    const node = container.querySelector<HTMLElement>('[data-slot="graph-node"]');
    fireEvent.pointerDown(node, { ...pointer, clientX: 15, clientY: 15 });
    expect(onMoveStart).toHaveBeenCalledWith({ x: 10, y: 10 }, expect.anything());
    expect(node.dataset.moving).toBe('true');

    fireEvent.pointerMove(window, { ...pointer, clientX: 57, clientY: 92 });
    expect(onMove).toHaveBeenLastCalledWith({ x: 50, y: 90 }, expect.anything());
    expect(node.style.left).toBe('50px');
    expect(node.style.top).toBe('90px');

    fireEvent.pointerUp(window, { ...pointer, clientX: 57, clientY: 92 });
    expect(onMoveEnd).toHaveBeenCalledWith({ x: 50, y: 90 }, expect.anything());
    expect(node.dataset.moving).toBeUndefined();
    unmount();
  });

  it('should not move a node when draggable is false or when dragging ' +
    'from a nodrag element', () => {
    const onMoveStart = vi.fn();
    const { container, unmount } = render(
      <Root>
        <Node id="a" draggable={false} onMoveStart={onMoveStart}>
          A
        </Node>
        <Node id="b" onMoveStart={onMoveStart}>
          <span className="nodrag">B</span>
        </Node>
      </Root>
    );

    fireEvent.pointerDown(container.querySelector('[data-node-id="a"]'), pointer);
    fireEvent.pointerDown(container.querySelector('.nodrag'), pointer);
    expect(onMoveStart).not.toHaveBeenCalled();
    unmount();
  });

  it('should not trigger a click on a node after it has been moved', () => {
    const onClick = vi.fn();
    const { container, unmount } = render(
      <Root>
        <Node id="a" onClick={onClick}>A</Node>
      </Root>
    );

    const node = container.querySelector<HTMLElement>('[data-slot="graph-node"]');
    expect(fireEvent.pointerDown(node, { ...pointer, clientX: 0, clientY: 0 }))
      .toBe(false);
    fireEvent.pointerMove(window, { ...pointer, clientX: 20, clientY: 20 });
    fireEvent.pointerUp(window, pointer);
    expect(fireEvent.click(node)).toBe(false);
    expect(onClick).not.toHaveBeenCalled();

    fireEvent.pointerDown(node, pointer);
    fireEvent.pointerUp(window, pointer);
    fireEvent.click(node);
    expect(onClick).toHaveBeenCalledTimes(1);
    unmount();
  });

  it('should apply position props received while moving once the move ' +
    'ends', () => {
    const Test = ({ x }: { x: number }) => (
      <Root>
        <Node id="a" x={x} y={0}>A</Node>
      </Root>
    );
    const { container, rerender, unmount } = render(<Test x={0} />);
    const node = container.querySelector<HTMLElement>('[data-slot="graph-node"]');

    fireEvent.pointerDown(node, { ...pointer, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(window, { ...pointer, clientX: 150, clientY: 0 });
    rerender(<Test x={100} />);
    expect(node.style.left).toBe('150px');
    fireEvent.pointerUp(window, { ...pointer, clientX: 150, clientY: 0 });
    expect(node.style.left).toBe('100px');
    unmount();
  });

  it('should keep its own size styles when autoSize is disabled', () => {
    const style = { width: 600, height: 300 };
    const ref = createRef<HTMLDivElement>();
    const { rerender, unmount } = render(
      <Root ref={ref} style={style}><Node id="a" /></Root>
    );

    rerender(
      <Root ref={ref} style={style} autoSize={false}>
        <Node id="a" />
      </Root>
    );
    expect(ref.current.style.width).toBe('600px');
    expect(ref.current.style.height).toBe('300px');
    unmount();
  });

  it('should connect two handles, whichever side the connection was ' +
    'started from', () => {
    const onConnect = vi.fn();
    const onConnectEnd = vi.fn();
    const { container, unmount } = render(
      <Root onConnect={onConnect} onConnectEnd={onConnectEnd}>
        <Node id="a" x={0} y={0}>
          <Handle id="out" type="source" />
        </Node>
        <Node id="b" x={300} y={0}>
          <Handle id="in" type="target" />
        </Node>
      </Root>
    );

    const source = container.querySelector('[data-handle-id="out"]');
    const target = container.querySelector('[data-handle-id="in"]');

    fireEvent.pointerDown(source, pointer);
    expect(source.getAttribute('data-state')).toBe('connecting');
    expect(container.querySelector('[data-slot="graph-connection-line"]')).toBeTruthy();
    fireEvent.pointerMove(window, { ...pointer, clientX: 50, clientY: 50 });
    expect(target.getAttribute('data-state')).toBeNull();
    fireEvent.pointerMove(window, { ...pointer, clientX: 305, clientY: 5 });
    expect(target.getAttribute('data-state')).toBe('valid');
    fireEvent.pointerUp(window, { ...pointer, clientX: 305, clientY: 5 });

    const connection = {
      source: 'a',
      sourceHandle: 'out',
      target: 'b',
      targetHandle: 'in',
    };
    expect(onConnect).toHaveBeenCalledWith(connection);
    expect(onConnectEnd).toHaveBeenCalledWith(expect.objectContaining({
      connection,
      position: { x: 305, y: 5 },
    }));
    expect(container.querySelector('[data-slot="graph-connection-line"]')).toBeFalsy();

    fireEvent.pointerDown(target, pointer);
    fireEvent.pointerUp(window, { ...pointer, clientX: 0, clientY: 0 });
    expect(onConnect).toHaveBeenCalledTimes(2);
    expect(onConnect).toHaveBeenLastCalledWith(connection);
    unmount();
  });

  it('should not connect two handles of the same type, or if the ' +
    'connection is refused by isValidConnection', () => {
    const onConnect = vi.fn();
    const onConnectEnd = vi.fn();
    const { container, unmount } = render(
      <Root
        onConnect={onConnect}
        onConnectEnd={onConnectEnd}
        isValidConnection={c => c.target !== 'c'}
      >
        <Node id="a" x={0}><Handle type="source" /></Node>
        <Node id="b" x={200}><Handle type="source" /></Node>
        <Node id="c" x={400}><Handle type="target" /></Node>
      </Root>
    );

    const [a, b, c] = Array.from(container.querySelectorAll('[data-slot="graph-handle"]'));

    const at = (clientX: number) => ({ ...pointer, clientX, clientY: 0 });

    fireEvent.pointerDown(a, at(0));
    fireEvent.pointerMove(window, at(200));
    expect(b.getAttribute('data-state')).toBe('invalid');
    fireEvent.pointerUp(window, at(200));

    fireEvent.pointerDown(a, at(0));
    fireEvent.pointerMove(window, at(400));
    expect(c.getAttribute('data-state')).toBe('invalid');
    fireEvent.pointerUp(window, at(400));

    expect(onConnect).not.toHaveBeenCalled();
    expect(onConnectEnd).toHaveBeenCalledTimes(2);
    expect(onConnectEnd).toHaveBeenLastCalledWith(expect.objectContaining({
      connection: null,
      to: { nodeId: 'c', handleId: 'target', type: 'target' },
    }));
    unmount();
  });

  it('should snap connections to the closest valid handle within ' +
    'connectionRadius', () => {
    const onConnect = vi.fn();
    const renderGraph = (connectionRadius?: number) => render(
      <Root onConnect={onConnect} connectionRadius={connectionRadius}>
        <Node id="a" x={0}><Handle type="source" /></Node>
        <Node id="b" x={200}><Handle type="target" /></Node>
        <Node id="c" x={190}><Handle type="source" /></Node>
      </Root>
    );
    const at = (clientX: number, clientY: number) => (
      { ...pointer, clientX, clientY }
    );

    const { container, unmount } = renderGraph();
    const [a, b, c] = Array.from(container.querySelectorAll('[data-slot="graph-handle"]'));

    fireEvent.pointerDown(a, at(0, 0));
    fireEvent.pointerMove(window, at(188, 8));
    expect(b.getAttribute('data-state')).toBe('valid');
    expect(c.getAttribute('data-state')).not.toBe('invalid');
    fireEvent.pointerMove(window, at(180, 40));
    expect(b.getAttribute('data-state')).not.toBe('valid');
    fireEvent.pointerUp(window, at(188, 8));
    expect(onConnect).toHaveBeenCalledWith(expect.objectContaining({
      source: 'a',
      target: 'b',
    }));
    unmount();

    const strict = renderGraph(0);
    const [strictA] = Array.from(strict.container.querySelectorAll(
      '[data-slot="graph-handle"]'
    ));

    fireEvent.pointerDown(strictA, at(0, 0));
    fireEvent.pointerUp(window, at(198, 0));
    expect(onConnect).toHaveBeenCalledTimes(1);
    strict.unmount();
  });

  it('should not render a label for boolean labels', () => {
    const { container, unmount } = render(
      <Root>
        <Node id="a" />
        <Node id="b" />
        <Edge source="a" target="b" label={false} />
        <Edge source="a" target="b" label={0} />
      </Root>
    );

    const labels = container.querySelectorAll('[data-slot="graph-edge-label"]');
    expect(labels.length).toBe(1);
    expect(labels[0].textContent).toBe('0');
    unmount();
  });

  it('should connect two handles with the keyboard', () => {
    const onConnect = vi.fn();
    const { container, unmount } = render(
      <Root onConnect={onConnect}>
        <Node id="a" x={0}><Handle id="out" type="source" /></Node>
        <Node id="b" x={300}><Handle id="in" type="target" /></Node>
      </Root>
    );

    const source = container.querySelector<HTMLElement>('[data-handle-id="out"]');
    const target = container.querySelector<HTMLElement>('[data-handle-id="in"]');
    expect(source.tabIndex).toBe(0);
    expect(source.getAttribute('aria-label')).toBe('out');

    fireEvent.keyDown(source, { key: 'Enter' });
    expect(source.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(source.getAttribute('aria-pressed')).toBe('false');

    fireEvent.keyDown(source, { key: ' ' });
    fireEvent.focus(target);
    expect(target.getAttribute('data-state')).toBe('valid');
    fireEvent.keyDown(target, { key: 'Enter' });
    expect(onConnect).toHaveBeenCalledWith({
      source: 'a',
      sourceHandle: 'out',
      target: 'b',
      targetHandle: 'in',
    });
    expect(container.querySelector('[data-slot="graph-connection-line"]')).toBeFalsy();
    unmount();
  });

  it('should only let the pointer that started a connection end it', () => {
    const onConnect = vi.fn();
    const { container, unmount } = render(
      <Root onConnect={onConnect}>
        <Node id="a" x={0}><Handle type="source" /></Node>
        <Node id="b" x={0} y={200}><Handle type="source" /></Node>
        <Node id="c" x={300}><Handle type="target" /></Node>
      </Root>
    );
    const [a, b] = Array.from(container.querySelectorAll('[data-slot="graph-handle"]'));
    const finger = (pointerId: number, clientX: number, clientY: number) => (
      { pointerId, button: 0, pointerType: 'touch', clientX, clientY }
    );

    fireEvent.pointerDown(a, finger(1, 0, 0));
    fireEvent.pointerDown(b, finger(2, 0, 200));
    expect(a.getAttribute('aria-pressed')).toBe('true');
    expect(b.getAttribute('aria-pressed')).toBe('false');

    fireEvent.pointerMove(window, finger(2, 300, 0));
    fireEvent.pointerUp(window, finger(2, 300, 0));
    expect(onConnect).not.toHaveBeenCalled();
    expect(a.getAttribute('aria-pressed')).toBe('true');

    fireEvent.pointerMove(window, finger(1, 300, 0));
    fireEvent.pointerUp(window, finger(1, 300, 0));
    expect(onConnect).toHaveBeenCalledTimes(1);
    expect(onConnect).toHaveBeenCalledWith(expect.objectContaining({
      source: 'a',
      target: 'c',
    }));
    unmount();
  });

  it('should replace a keyboard connection with a pointer one', () => {
    const onConnectEnd = vi.fn();
    const { container, unmount } = render(
      <Root onConnectEnd={onConnectEnd}>
        <Node id="a" x={0}><Handle type="source" /></Node>
        <Node id="b" x={0} y={200}><Handle type="source" /></Node>
      </Root>
    );
    const [a, b] = Array.from(container.querySelectorAll('[data-slot="graph-handle"]'));

    fireEvent.keyDown(a, { key: 'Enter' });
    fireEvent.pointerDown(b, { ...pointer, clientX: 0, clientY: 200 });
    expect(onConnectEnd).toHaveBeenCalledWith(expect.objectContaining({
      from: expect.objectContaining({ nodeId: 'a' }),
      cancelled: true,
    }));
    expect(b.getAttribute('aria-pressed')).toBe('true');
    unmount();
  });

  it('should notify when a connection is cancelled', () => {
    const onConnectEnd = vi.fn();
    const { container, unmount } = render(
      <Root onConnectEnd={onConnectEnd}>
        <Node id="a"><Handle type="source" /></Node>
      </Root>
    );

    fireEvent.pointerDown(container.querySelector('[data-slot="graph-handle"]'), pointer);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onConnectEnd).toHaveBeenCalledWith(expect.objectContaining({
      connection: null,
      cancelled: true,
    }));
    fireEvent.pointerUp(window, pointer);
    expect(onConnectEnd).toHaveBeenCalledTimes(1);
    unmount();
  });

  it('should keep the connection line attached to a moving origin', () => {
    const api = createRef<GraphApi>();
    const { container, unmount } = render(
      <Root apiRef={api} connectionLineType="straight">
        <Node id="a" x={0}><Handle type="source" /></Node>
      </Root>
    );

    fireEvent.keyDown(container.querySelector('[data-slot="graph-handle"]'), { key: 'Enter' });
    expect(container.querySelector('[data-slot="graph-connection-line-path"]')
      .getAttribute('d')).toBe('M0,0 L0,0');
    act(() => api.current.store.setNode('a', { x: 50 }));
    expect(container.querySelector('[data-slot="graph-connection-line-path"]')
      .getAttribute('d')).toBe('M50,0 L0,0');
    unmount();
  });

  it('should cancel a connection when its origin handle is removed', () => {
    const onConnect = vi.fn();
    const Test = ({ withSource = true }: { withSource?: boolean }) => (
      <Root onConnect={onConnect}>
        <Node id="a" x={0}>
          { withSource && <Handle id="out" type="source" /> }
        </Node>
        <Node id="b" x={300}><Handle id="in" type="target" /></Node>
      </Root>
    );
    const { container, rerender, unmount } = render(<Test />);

    fireEvent.pointerDown(
      container.querySelector('[data-handle-id="out"]'),
      { ...pointer, clientX: 0, clientY: 0 },
    );
    rerender(<Test withSource={false} />);
    expect(container.querySelector('[data-slot="graph-connection-line"]')).toBeFalsy();
    fireEvent.pointerUp(window, { ...pointer, clientX: 300, clientY: 0 });
    expect(onConnect).not.toHaveBeenCalled();
    unmount();
  });

  it('should rerender selectors returning a mutated store collection', () => {
    const NodesCount = () => {
      const nodes = useGraphSelector(['nodes'], useCallback(
        (graph: GraphStore) => graph.nodes,
        []
      ));

      return <span className="count">{ nodes?.size }</span>;
    };

    const Test = ({ withB }: { withB: boolean }) => (
      <Root>
        <Node id="a" />
        { withB && <Node id="b" /> }
        <NodesCount />
      </Root>
    );
    const { container, rerender, unmount } = render(<Test withB={false} />);

    expect(container.querySelector('.count').textContent).toBe('1');
    rerender(<Test withB />);
    expect(container.querySelector('.count').textContent).toBe('2');
    unmount();
  });

  it('should not rerender selectors returning an unchanged primitive', () => {
    const api = createRef<GraphApi>();
    const renders = vi.fn();

    const NodesCount = () => {
      const count = useGraphSelector(['nodes'], useCallback(
        (graph: GraphStore) => graph.nodes.size,
        []
      ));

      renders(count);

      return <span className="count">{ count }</span>;
    };

    const { container, unmount } = render(
      <Root apiRef={api}>
        <Node id="a" />
        <NodesCount />
      </Root>
    );

    expect(container.querySelector('.count').textContent).toBe('1');
    renders.mockClear();
    act(() => api.current.store.setNode('a', { x: 100 }));
    expect(renders).not.toHaveBeenCalled();
    unmount();
  });

  it('should fall back to node sides when nodes have no handles', () => {
    const api = createRef<GraphApi>();
    const { unmount } = render(
      <Root apiRef={api}>
        <Node id="a" x={10} y={20} />
      </Root>
    );

    api.current.store.setNode('a', { width: 100, height: 40 });
    const node = { minX: 10, minY: 20, maxX: 110, maxY: 60 };

    expect(api.current.store.getAnchor('a', undefined, 'source'))
      .toEqual({ x: 110, y: 40, position: 'right', node });
    expect(api.current.store.getAnchor('a', undefined, 'target'))
      .toEqual({ x: 10, y: 40, position: 'left', node });
    unmount();
  });
});

describe('Graph parts', () => {
  it('should forward refs to the dom elements', () => {
    const root = createRef<HTMLDivElement>();
    const node = createRef<HTMLDivElement>();
    const handle = createRef<HTMLDivElement>();
    const edge = createRef<SVGSVGElement>();
    const { container, unmount } = render(
      <Root ref={root}>
        <Node ref={node} id="a"><Handle ref={handle} type="source" /></Node>
        <Node id="b"><Handle type="target" /></Node>
        <Edge ref={edge} source="a" target="b" />
      </Root>
    );

    expect(root.current).toBe(container.querySelector('[data-slot="graph"]'));
    expect(node.current).toBe(
      container.querySelector('[data-slot="graph-node"]')
    );
    expect(handle.current).toBe(
      container.querySelector('[data-slot="graph-handle"]')
    );
    expect(edge.current).toBe(
      container.querySelector('[data-slot="graph-edge"]')
    );
    unmount();
  });

  it('should render a node as its child with asChild', () => {
    const onClick = vi.fn();
    const { container, unmount } = render(
      <Root>
        <Node asChild id="a" x={20} y={30} selected onClick={onClick}>
          <article className="custom">
            A
            <Handle type="source" position="bottom" />
          </article>
        </Node>
      </Root>
    );
    const node = container.querySelector<HTMLElement>('article');

    expect(node.dataset.slot).toBe('graph-node');
    expect(node.dataset.nodeId).toBe('a');
    expect(node.dataset.selected).toBe('true');
    expect(node.classList.contains('custom')).toBe(true);
    expect(node.classList.contains('ring-2')).toBe(true);
    expect(node.style.left).toBe('20px');
    expect(node.style.top).toBe('30px');
    expect(container.querySelector('[data-slot="graph-handle"]')
      .getAttribute('data-node-id')).toBe('a');
    expect(container.querySelector('[data-slot="graph-handle"]')
      .getAttribute('data-position')).toBe('bottom');

    fireEvent.click(node);
    expect(onClick).toHaveBeenCalled();
    unmount();
  });

  it('should expose state through data attributes', () => {
    const { container, unmount } = render(
      <Root>
        <Node id="a" draggable={false}>
          <Handle type="source" connectable={false} />
        </Node>
        <Node id="b"><Handle type="target" /></Node>
        <Edge
          source="a"
          target="b"
          type="step"
          selected
          animated
          label="Label"
        />
      </Root>
    );
    const [a, b] = Array.from(container.querySelectorAll<HTMLElement>(
      '[data-slot="graph-node"]'
    ));
    const [source, target] = Array.from(container.querySelectorAll(
      '[data-slot="graph-handle"]'
    ));
    const edge = container.querySelector('[data-slot="graph-edge"]');

    expect(a.dataset.draggable).toBeUndefined();
    expect(b.dataset.draggable).toBe('true');
    expect(source.getAttribute('aria-disabled')).toBe('true');
    expect(source.getAttribute('tabindex')).toBeNull();
    expect(source.getAttribute('data-connectable')).toBeNull();
    expect(target.getAttribute('data-connectable')).toBe('true');
    expect(target.getAttribute('data-handle-type')).toBe('target');
    expect(edge.getAttribute('data-type')).toBe('step');
    expect(edge.getAttribute('data-selected')).toBe('true');
    expect(edge.getAttribute('data-animated')).toBe('true');
    expect(edge.querySelector('animate')).toBeTruthy();
    expect(container.querySelector('[data-slot="graph-edge-label"]')
      .getAttribute('data-selected')).toBe('true');
    unmount();
  });

  it('should give access to the store & current node through hooks', () => {
    let graph: GraphStore;

    const NodeId = () => {
      const node = useGraphNode();

      graph = useGraph();

      return <span className="node-id">{ node?.id }</span>;
    };

    const { container, unmount } = render(
      <Root>
        <Node id="a"><NodeId /></Node>
      </Root>
    );

    expect(container.querySelector('.node-id').textContent).toBe('a');
    expect(graph.nodes.has('a')).toBe(true);
    unmount();
  });
});

describe('Graph edge paths', () => {
  const source = { x: 0, y: 0, position: 'right' as const };
  const target = { x: 100, y: 50, position: 'left' as const };

  it('should compute a bezier path', () => {
    const edge = getBezierPath(source, target);
    expect(edge.path).toBe('M0,0 C50,0 50,50 100,50');
    expect(edge.labelX).toBe(50);
    expect(edge.labelY).toBe(25);
    expect(edge.bounds).toEqual({ minX: 0, minY: 0, maxX: 100, maxY: 50 });
  });

  it('should compute a straight path', () => {
    expect(getStraightPath(source, target).path).toBe('M0,0 L100,50');
  });

  it('should compute a step path', () => {
    expect(getStepPath(source, target, { borderRadius: 0 }).path)
      .toBe('M0,0 L50,0 L50,50 L100,50');
    expect(getStepPath(source, target).path)
      .toBe('M0,0 L45,0 Q50,0 50,5 L50,45 Q50,50 55,50 L100,50');
    expect(getStepPath(source, target)).toMatchObject({
      labelX: 50,
      labelY: 25,
    });
  });

  it('should route step paths out of and into each handle\'s side', () => {
    const options = { borderRadius: 0 };

    expect(getStepPath(
      { x: 0, y: 0, position: 'right' },
      { x: 300, y: 100, position: 'top' },
      options,
    ).path).toBe('M0,0 L300,0 L300,100');

    expect(getStepPath(
      { x: 300, y: 0, position: 'right' },
      { x: 0, y: 100, position: 'left' },
      options,
    ).path).toBe('M300,0 L320,0 L320,50 L-20,50 L-20,100 L0,100');

    expect(getStepPath(
      { x: 0, y: 100, position: 'right' },
      { x: 200, y: 0, position: 'top' },
      options,
    ).path).toBe('M0,100 L20,100 L20,-20 L200,-20 L200,0');
  });

  it('should detour around nodes when step handles face away from each ' +
    'other on the same line', () => {
    const options = { borderRadius: 0 };

    expect(getStepPath(
      { x: 300, y: 0, position: 'right' },
      { x: 0, y: 0, position: 'left' },
      options,
    ).path).toBe('M300,0 L320,0 L320,20 L-20,20 L-20,0 L0,0');

    expect(getStepPath(
      {
        x: 300,
        y: 0,
        position: 'right',
        node: { minX: 200, minY: -30, maxX: 300, maxY: 30 },
      },
      {
        x: 0,
        y: 0,
        position: 'left',
        node: { minX: 0, minY: -30, maxX: 100, maxY: 30 },
      },
      options,
    ).path).toBe('M300,0 L320,0 L320,-50 L-20,-50 L-20,0 L0,0');
  });
});
