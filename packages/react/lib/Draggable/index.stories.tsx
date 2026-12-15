import { type DragEvent, useCallback, useState } from 'react';

import Droppable, { type DraggingPositionType } from '../Droppable';
import Draggable from '.';

export default { title: 'react/Draggable' };

const cardClassName = 'rounded-lg border border-border bg-card px-4 py-3 ' +
  'text-sm text-card-foreground';

const DraggableItem = ({ name }: { name: string }) => (
  <Draggable
    data={{ name }}
    className={cardClassName + ' cursor-grab data-[dragged]:opacity-50'}
  >
    { name }
  </Draggable>
);

export const Basic = () => {
  const [items, setItems] = useState([]);

  return (
    <div className="flex gap-5">
      <div className="flex w-40 flex-col gap-2">
        { ['Item 1', 'Item 2', 'Item 3'].map((name, i) => (
          <DraggableItem key={i} name={name} />
        )) }
      </div>
      <Droppable
        className={
          'min-h-40 w-60 rounded-lg border border-dashed border-border p-5 ' +
          'text-sm data-[over]:border-foreground data-[over]:bg-muted'
        }
        onDrop={(data: any) => setItems([...items, data])}
      >
        { items.map((item, i) => <div key={i}>{ item.name }</div>) }
      </Droppable>
    </div>
  );
};

type Item = { name: string; items: Item[] };

interface DroppableItemProps {
  item: Item;
  onDrop: (
    target: Item,
    containerPath: string | undefined,
    data: Item,
    position: DraggingPositionType,
    e: DragEvent<HTMLElement>
  ) => void;
}

const DroppableItem = ({ item, onDrop }: DroppableItemProps) => (
  <Droppable
    asChild
    onDrop={onDrop.bind(null, item, undefined)}
  >
    <Draggable
      data={item}
      className={
        cardClassName + ' border-t-2 border-b-2 ' +
        'data-[position=before]:border-t-foreground ' +
        'data-[position=after]:border-b-foreground'
      }
      onDrag={e => e.stopPropagation()}
      onDragStart={e => e.stopPropagation()}
      onDragEnd={e => e.stopPropagation()}
    >
      <div>{ item.name }</div>
      <Droppable
        className="mt-2 flex flex-col gap-2 rounded-xl bg-muted p-4"
        onDrop={onDrop.bind(null, item, 'items')}
      >
        { item.items.map((childItem, i) => (
          <DroppableItem key={i} item={childItem} onDrop={onDrop} />
        )) }
      </Droppable>
    </Draggable>
  </Droppable>
);

export const Nested = () => {
  const [items, setItems] = useState<Item[]>([
    { name: 'Item 1', items: [] },
    { name: 'Item 3', items: [
      { name: 'Item 2', items: [] },
    ] },
  ]);

  const removeItemByName = useCallback((
    name: string,
    parent?: Item[],
  ): Item | undefined => {
    const container = parent ?? items;

    for (let i = 0; i < container.length; i++) {
      if (container[i].name === name) {
        return container.splice(i, 1)[0];
      }

      const found = removeItemByName(name, container[i].items);

      if (found) {
        return found;
      }
    }
  }, [items]);

  const onDrop = useCallback((
    target: Item,
    containerPath: string | undefined,
    data: Item,
    position: DraggingPositionType,
    e: DragEvent<HTMLElement>
  ) => {
    e.stopPropagation();

    if (target.name === data.name) {
      return;
    }

    removeItemByName(data.name, items);

    const container = containerPath
      ? target[containerPath as keyof Item] as Item[]
      : items;
    const targetIndex = container
      .findIndex(item => item.name === target.name);

    if (typeof targetIndex === 'undefined' || targetIndex === -1) {
      container.push(data);
    } else {
      container.splice(
        position === 'before' ? targetIndex : targetIndex + 1,
        0,
        data,
      );
    }

    setItems([...items]);
  }, [removeItemByName, items]);

  return (
    <div className="flex w-80 flex-col gap-2">
      { items.map((item, i) => (
        <DroppableItem key={i} item={item} onDrop={onDrop} />
      )) }
    </div>
  );
};
