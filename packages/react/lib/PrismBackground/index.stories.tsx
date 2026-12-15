import { useState } from 'react';

import Button from '../Button';
import { Mark } from '../Logo';
import PrismBackground from '.';

export default { title: 'react/PrismBackground' };

export const Basic = () => (
  <div className="relative isolate flex size-56 items-center justify-center">
    <PrismBackground className="-inset-[20%]" />
    <Mark size={200} />
  </div>
);

export const Intensities = () => (
  <div className="flex gap-16 p-10">
    <div className="relative isolate size-40">
      <PrismBackground className="inset-0" />
    </div>
    <div className="relative isolate size-40">
      <PrismBackground intensity="soft" className="inset-0" />
    </div>
  </div>
);

export const Seeds = () => (
  <div className="grid grid-cols-4 gap-10 p-10">
    { ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(seed => (
      <div key={seed} className="relative isolate size-32">
        <PrismBackground seed={seed} blur={40} className="inset-0" />
      </div>
    )) }
  </div>
);

export const Random = () => {
  const [seed, setSeed] = useState(() => Math.random());

  return (
    <div className="flex flex-col items-start gap-10 p-10">
      <Button variant="outline" onClick={() => setSeed(Math.random())}>
        Shuffle
      </Button>
      <div className="relative isolate size-56">
        <PrismBackground seed={seed} className="inset-0" />
      </div>
    </div>
  );
};
