import { useState } from 'react';

import type { ToastVariant, ToastViewportPosition } from '../Toast';
import Button from '../Button';
import Toasts from '../Toasts';
import ToastsControl, { useToasts } from '.';

export default { title: 'react/ToastsControl' };

const variants: ToastVariant[] = [
  'default', 'success', 'danger', 'info', 'warning',
];

const Comp = ({ position }: { position?: ToastViewportPosition }) => {
  const { add } = useToasts();

  return (
    <>
      <div className="flex gap-2">
        { variants.map(v => (
          <Button
            key={v}
            variant="outline"
            onClick={() => add({
              variant: v,
              duration: 5000,
              title: 'Offer archived',
              content: 'You can restore it from the archive.',
              action: { label: 'Undo', altText: 'Undo archive' },
            })}
          >
            Add { v } toast
          </Button>
        )) }
        <Button
          variant="outline"
          onClick={() => add({ content: 'This one stays', lifespan: 0 })}
        >
          Add persistent toast
        </Button>
      </div>
      <Toasts position={position} />
    </>
  );
};

export const Basic = () => (
  <ToastsControl>
    <Comp />
  </ToastsControl>
);

export const Positions = () => {
  const [position, setPosition] = useState<ToastViewportPosition>('top-right');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        { ([
          'top-left', 'top-center', 'top-right',
          'bottom-left', 'bottom-center', 'bottom-right',
        ] as ToastViewportPosition[]).map(p => (
          <Button
            key={p}
            variant={p === position ? 'primary' : 'secondary'}
            size="1"
            onClick={() => setPosition(p)}
          >
            { p }
          </Button>
        )) }
      </div>
      <ToastsControl
        swipeDirection={position.endsWith('left') ? 'left' : 'right'}
      >
        <Comp position={position} />
      </ToastsControl>
    </div>
  );
};
