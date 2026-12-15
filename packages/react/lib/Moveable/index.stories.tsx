import { useState } from 'react';

import * as InfiniteCanvas from '../InfiniteCanvas';
import Button from '../Button';
import Moveable, { type MoveableProps } from '.';

export default { title: 'react/Moveable' };

export const Basic = () => (
  <Moveable asChild>
    <Button>Click me!</Button>
  </Moveable>
);

export const WithPositionStrategy = () => (
  <Moveable asChild strategy="position">
    <Button>Click me!</Button>
  </Moveable>
);

const ZoomedMoveable = (props: MoveableProps) => {
  const { zoom } = InfiniteCanvas.useInfiniteCanvas();

  return (
    <Moveable { ...props } transformScale={zoom} />
  );
};

export const InsideInfiniteCanvas = () => (
  <InfiniteCanvas.Root className="fixed top-0 left-0 h-screen w-screen">
    <ZoomedMoveable asChild>
      <Button>Click me!</Button>
    </ZoomedMoveable>
  </InfiniteCanvas.Root>
);

export const Controlled = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [disabled, setDisabled] = useState(false);

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => setPosition({
            x: position.x + 10,
            y: position.y + 10,
          })}
        >
          Move elsewhere
        </Button>
        <Button variant="outline" onClick={() => setDisabled(!disabled)}>
          { disabled ? 'Enable' : 'Disable' }
        </Button>
      </div>
      <Moveable
        asChild
        x={position.x}
        y={position.y}
        disabled={disabled}
        onMoveEnd={state => setPosition({ x: state.deltaX, y: state.deltaY })}
      >
        <Button>Click me!</Button>
      </Moveable>
    </div>
  );
};

export const OnGrid = () => (
  <Moveable asChild step={50}>
    <Button>Click me!</Button>
  </Moveable>
);
