import { useState } from 'react';

import Transition from '.';

export default { title: 'transitions/Transition' };

export const Basic = () => {
  const [enabled, setEnabled] = useState(false);
  const [timeout, setTimeout] = useState(100);

  return (
    <div className="flex flex-col items-start gap-4">
      <label className="flex flex-col gap-1.5 text-sm">
        <span>Timeout (in ms)</span>
        <input
          type="number"
          className="h-8 rounded-md border border-input bg-transparent px-3"
          value={timeout}
          onChange={e => setTimeout(Number(e.target.value))}
        />
      </label>
      <button
        className="h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
        onClick={() => setEnabled(e => !e)}
      >
        Toggle animation
      </button>
      <Transition in={enabled} timeout={timeout} name="jp-slide-in-down-menu">
        <div>Text</div>
      </Transition>
    </div>
  );
};
