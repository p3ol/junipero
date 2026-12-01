import { createRef, useCallback } from 'react';
import { act, fireEvent, render } from '@testing-library/react';

import type { GraphStore } from './store';
import { getBezierPath, getStepPath, getStraightPath } from '../GraphEdge/paths';
import { useGraphSelector } from '../hooks';
import GraphNode from '../GraphNode';
import GraphHandle from '../GraphHandle';
import GraphEdge from '../GraphEdge';
import Graph, { type GraphRef } from '.';

const pointer = { pointerId: 1, button: 0 };

describe('<Graph />', () => {
  it('should render a graph with nodes, handles & edges', () => {
    const { container, unmount } = render(
      <Graph>
        <GraphNode id="a" x={0} y={0}>
          A
          <GraphHandle type="source" />
        </GraphNode>
        <GraphNode id="b" x={200} y={100}>
          B
          <GraphHandle type="target" />
        </GraphNode>
        <GraphEdge source="a" target="b" label="a to b" arrow />
      </Graph>
    );

    expect(container).toMatchSnapshot();
    expect(container.querySelectorAll('.graph-node').length).toBe(2);
    expect(container.querySelectorAll('.graph-handle').length).toBe(2);
    expect(container.querySelector('.graph-edge-path')).toBeTruthy();
    expect(container.querySelector('.graph-edge-label').textContent)
      .toBe('a to b');
    unmount();
  });

  it('should allow to customize the arrow size', () => {
    const { container, unmount } = render(
      <Graph>
        <GraphNode id="a" />
        <GraphNode id="b" />
        <GraphEdge source="a" target="b" arrow arrowSize={20} />
      </Graph>
    );

    const marker = container.querySelector('.graph-edge-arrow');
    expect(marker.getAttribute('markerWidth')).toBe('20');
    expect(marker.getAttribute('markerHeight')).toBe('20');
    expect(marker.getAttribute('viewBox')).toBe('0 0 10 10');
    unmount();
  });

  it('should apply line styles to edges', () => {
    const { container, unmount } = render(
      <Graph>
        <GraphNode id="a" />
        <GraphNode id="b" />
        <GraphEdge source="a" target="b" />
        <GraphEdge source="a" target="b" lineStyle="dashed" />
        <GraphEdge source="a" target="b" lineStyle="dotted" />
      </Graph>
    );

    const edges = container.querySelectorAll('.graph-edge');
    expect(edges[0].classList.contains('solid')).toBe(true);
    expect(edges[1].classList.contains('dashed')).toBe(true);
    expect(edges[2].classList.contains('dotted')).toBe(true);
    unmount();
  });

  it('should not render an edge if one of its nodes is missing', () => {
    const { container, unmount } = render(
      <Graph>
        <GraphNode id="a" />
        <GraphEdge source="a" target="missing" />
      </Graph>
    );

    expect(container.querySelector('.graph-edge')).toBeFalsy();
    unmount();
  });

  it('should register nodes into the graph store and compute bounds', () => {
    const ref = createRef<GraphRef>();
    const { unmount } = render(
      <Graph ref={ref}>
        <GraphNode id="a" x={-50} y={20} />
        <GraphNode id="b" x={300} y={150} />
      </Graph>
    );

    expect(ref.current.store.nodes.get('a')).toMatchObject({ x: -50, y: 20 });
    expect(ref.current.getBounds()).toMatchObject({
      minX: -50,
      minY: 20,
      maxX: 300,
      maxY: 150,
    });
    expect(ref.current.innerRef.current.style.left).toBe('-50px');
    expect(
      (ref.current.innerRef.current.firstChild as HTMLElement).style.left
    ).toBe('50px');
    unmount();
  });

  it('should move a node and snap it to the given step', () => {
    const onMoveStart = vi.fn();
    const onMove = vi.fn();
    const onMoveEnd = vi.fn();
    const { container, unmount } = render(
      <Graph>
        <GraphNode
          id="a"
          x={10}
          y={10}
          step={10}
          onMoveStart={onMoveStart}
          onMove={onMove}
          onMoveEnd={onMoveEnd}
        >
          A
        </GraphNode>
      </Graph>
    );

    const node = container.querySelector<HTMLElement>('.graph-node');
    fireEvent.pointerDown(node, { ...pointer, clientX: 15, clientY: 15 });
    expect(onMoveStart).toHaveBeenCalledWith({ x: 10, y: 10 }, expect.anything());
    expect(node.className).toContain('moving');

    fireEvent.pointerMove(window, { ...pointer, clientX: 57, clientY: 92 });
    expect(onMove).toHaveBeenLastCalledWith({ x: 50, y: 90 }, expect.anything());
    expect(node.style.left).toBe('50px');
    expect(node.style.top).toBe('90px');

    fireEvent.pointerUp(window, { ...pointer, clientX: 57, clientY: 92 });
    expect(onMoveEnd).toHaveBeenCalledWith({ x: 50, y: 90 }, expect.anything());
    expect(node.className).not.toContain('moving');
    unmount();
  });

  it('should not move a node when draggable is false or when dragging ' +
    'from a nodrag element', () => {
    const onMoveStart = vi.fn();
    const { container, unmount } = render(
      <Graph>
        <GraphNode id="a" draggable={false} onMoveStart={onMoveStart}>
          A
        </GraphNode>
        <GraphNode id="b" onMoveStart={onMoveStart}>
          <span className="nodrag">B</span>
        </GraphNode>
      </Graph>
    );

    fireEvent.pointerDown(container.querySelector('[data-node-id="a"]'), pointer);
    fireEvent.pointerDown(container.querySelector('.nodrag'), pointer);
    expect(onMoveStart).not.toHaveBeenCalled();
    unmount();
  });

  it('should not trigger a click on a node after it has been moved', () => {
    const onClick = vi.fn();
    const { container, unmount } = render(
      <Graph>
        <GraphNode id="a" onClick={onClick}>A</GraphNode>
      </Graph>
    );

    const node = container.querySelector<HTMLElement>('.graph-node');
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
      <Graph>
        <GraphNode id="a" x={x} y={0}>A</GraphNode>
      </Graph>
    );
    const { container, rerender, unmount } = render(<Test x={0} />);
    const node = container.querySelector<HTMLElement>('.graph-node');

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
    const ref = createRef<GraphRef>();
    const { rerender, unmount } = render(
      <Graph ref={ref} style={style}><GraphNode id="a" /></Graph>
    );

    rerender(
      <Graph ref={ref} style={style} autoSize={false}>
        <GraphNode id="a" />
      </Graph>
    );
    expect(ref.current.innerRef.current.style.width).toBe('600px');
    expect(ref.current.innerRef.current.style.height).toBe('300px');
    unmount();
  });

  it('should connect two handles, whichever side the connection was ' +
    'started from', () => {
    const onConnect = vi.fn();
    const onConnectEnd = vi.fn();
    const { container, unmount } = render(
      <Graph onConnect={onConnect} onConnectEnd={onConnectEnd}>
        <GraphNode id="a" x={0} y={0}>
          <GraphHandle id="out" type="source" />
        </GraphNode>
        <GraphNode id="b" x={300} y={0}>
          <GraphHandle id="in" type="target" />
        </GraphNode>
      </Graph>
    );

    const source = container.querySelector('[data-handle-id="out"]');
    const target = container.querySelector('[data-handle-id="in"]');

    fireEvent.pointerDown(source, pointer);
    expect(source.className).toContain('connecting');
    expect(container.querySelector('.graph-connection-line')).toBeTruthy();
    fireEvent.pointerMove(window, { ...pointer, clientX: 50, clientY: 50 });
    expect(target.className).not.toContain('valid');
    fireEvent.pointerMove(window, { ...pointer, clientX: 305, clientY: 5 });
    expect(target.className).toContain('valid');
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
    expect(container.querySelector('.graph-connection-line')).toBeFalsy();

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
      <Graph
        onConnect={onConnect}
        onConnectEnd={onConnectEnd}
        isValidConnection={c => c.target !== 'c'}
      >
        <GraphNode id="a" x={0}><GraphHandle type="source" /></GraphNode>
        <GraphNode id="b" x={200}><GraphHandle type="source" /></GraphNode>
        <GraphNode id="c" x={400}><GraphHandle type="target" /></GraphNode>
      </Graph>
    );

    const [a, b, c] = Array.from(container.querySelectorAll('.graph-handle'));

    const at = (clientX: number) => ({ ...pointer, clientX, clientY: 0 });

    fireEvent.pointerDown(a, at(0));
    fireEvent.pointerMove(window, at(200));
    expect(b.className).toContain('invalid');
    fireEvent.pointerUp(window, at(200));

    fireEvent.pointerDown(a, at(0));
    fireEvent.pointerMove(window, at(400));
    expect(c.className).toContain('invalid');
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
      <Graph onConnect={onConnect} connectionRadius={connectionRadius}>
        <GraphNode id="a" x={0}><GraphHandle type="source" /></GraphNode>
        <GraphNode id="b" x={200}><GraphHandle type="target" /></GraphNode>
        <GraphNode id="c" x={190}><GraphHandle type="source" /></GraphNode>
      </Graph>
    );
    const at = (clientX: number, clientY: number) => (
      { ...pointer, clientX, clientY }
    );

    const { container, unmount } = renderGraph();
    const [a, b, c] = Array.from(container.querySelectorAll('.graph-handle'));

    fireEvent.pointerDown(a, at(0, 0));
    fireEvent.pointerMove(window, at(188, 8));
    expect(b.classList.contains('valid')).toBe(true);
    expect(c.classList.contains('invalid')).toBe(false);
    fireEvent.pointerMove(window, at(180, 40));
    expect(b.classList.contains('valid')).toBe(false);
    fireEvent.pointerUp(window, at(188, 8));
    expect(onConnect).toHaveBeenCalledWith(expect.objectContaining({
      source: 'a',
      target: 'b',
    }));
    unmount();

    const strict = renderGraph(0);
    const [strictA] = Array.from(strict.container.querySelectorAll(
      '.graph-handle'
    ));

    fireEvent.pointerDown(strictA, at(0, 0));
    fireEvent.pointerUp(window, at(198, 0));
    expect(onConnect).toHaveBeenCalledTimes(1);
    strict.unmount();
  });

  it('should not render a label for boolean labels', () => {
    const { container, unmount } = render(
      <Graph>
        <GraphNode id="a" />
        <GraphNode id="b" />
        <GraphEdge source="a" target="b" label={false} />
        <GraphEdge source="a" target="b" label={0} />
      </Graph>
    );

    const labels = container.querySelectorAll('.graph-edge-label');
    expect(labels.length).toBe(1);
    expect(labels[0].textContent).toBe('0');
    unmount();
  });

  it('should connect two handles with the keyboard', () => {
    const onConnect = vi.fn();
    const { container, unmount } = render(
      <Graph onConnect={onConnect}>
        <GraphNode id="a" x={0}><GraphHandle id="out" type="source" /></GraphNode>
        <GraphNode id="b" x={300}><GraphHandle id="in" type="target" /></GraphNode>
      </Graph>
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
    expect(target.classList.contains('valid')).toBe(true);
    fireEvent.keyDown(target, { key: 'Enter' });
    expect(onConnect).toHaveBeenCalledWith({
      source: 'a',
      sourceHandle: 'out',
      target: 'b',
      targetHandle: 'in',
    });
    expect(container.querySelector('.graph-connection-line')).toBeFalsy();
    unmount();
  });

  it('should only let the pointer that started a connection end it', () => {
    const onConnect = vi.fn();
    const { container, unmount } = render(
      <Graph onConnect={onConnect}>
        <GraphNode id="a" x={0}><GraphHandle type="source" /></GraphNode>
        <GraphNode id="b" x={0} y={200}><GraphHandle type="source" /></GraphNode>
        <GraphNode id="c" x={300}><GraphHandle type="target" /></GraphNode>
      </Graph>
    );
    const [a, b] = Array.from(container.querySelectorAll('.graph-handle'));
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
      <Graph onConnectEnd={onConnectEnd}>
        <GraphNode id="a" x={0}><GraphHandle type="source" /></GraphNode>
        <GraphNode id="b" x={0} y={200}><GraphHandle type="source" /></GraphNode>
      </Graph>
    );
    const [a, b] = Array.from(container.querySelectorAll('.graph-handle'));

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
      <Graph onConnectEnd={onConnectEnd}>
        <GraphNode id="a"><GraphHandle type="source" /></GraphNode>
      </Graph>
    );

    fireEvent.pointerDown(container.querySelector('.graph-handle'), pointer);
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
    const ref = createRef<GraphRef>();
    const { container, unmount } = render(
      <Graph ref={ref} connectionLineType="straight">
        <GraphNode id="a" x={0}><GraphHandle type="source" /></GraphNode>
      </Graph>
    );

    fireEvent.keyDown(container.querySelector('.graph-handle'), { key: 'Enter' });
    expect(container.querySelector('.graph-connection-line-path')
      .getAttribute('d')).toBe('M0,0 L0,0');
    act(() => ref.current.store.setNode('a', { x: 50 }));
    expect(container.querySelector('.graph-connection-line-path')
      .getAttribute('d')).toBe('M50,0 L0,0');
    unmount();
  });

  it('should cancel a connection when its origin handle is removed', () => {
    const onConnect = vi.fn();
    const Test = ({ withSource = true }: { withSource?: boolean }) => (
      <Graph onConnect={onConnect}>
        <GraphNode id="a" x={0}>
          { withSource && <GraphHandle id="out" type="source" /> }
        </GraphNode>
        <GraphNode id="b" x={300}><GraphHandle id="in" type="target" /></GraphNode>
      </Graph>
    );
    const { container, rerender, unmount } = render(<Test />);

    fireEvent.pointerDown(
      container.querySelector('[data-handle-id="out"]'),
      { ...pointer, clientX: 0, clientY: 0 },
    );
    rerender(<Test withSource={false} />);
    expect(container.querySelector('.graph-connection-line')).toBeFalsy();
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
      <Graph>
        <GraphNode id="a" />
        { withB && <GraphNode id="b" /> }
        <NodesCount />
      </Graph>
    );
    const { container, rerender, unmount } = render(<Test withB={false} />);

    expect(container.querySelector('.count').textContent).toBe('1');
    rerender(<Test withB />);
    expect(container.querySelector('.count').textContent).toBe('2');
    unmount();
  });

  it('should not rerender selectors returning an unchanged primitive', () => {
    const ref = createRef<GraphRef>();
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
      <Graph ref={ref}>
        <GraphNode id="a" />
        <NodesCount />
      </Graph>
    );

    expect(container.querySelector('.count').textContent).toBe('1');
    renders.mockClear();
    act(() => ref.current.store.setNode('a', { x: 100 }));
    expect(renders).not.toHaveBeenCalled();
    unmount();
  });

  it('should fall back to node sides when nodes have no handles', () => {
    const ref = createRef<GraphRef>();
    const { unmount } = render(
      <Graph ref={ref}>
        <GraphNode id="a" x={10} y={20} />
      </Graph>
    );

    ref.current.store.setNode('a', { width: 100, height: 40 });
    const node = { minX: 10, minY: 20, maxX: 110, maxY: 60 };

    expect(ref.current.store.getAnchor('a', undefined, 'source'))
      .toEqual({ x: 110, y: 40, position: 'right', node });
    expect(ref.current.store.getAnchor('a', undefined, 'target'))
      .toEqual({ x: 10, y: 40, position: 'left', node });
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
