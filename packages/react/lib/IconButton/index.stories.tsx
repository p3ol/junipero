import type { ButtonVariant } from '../Button';
import { Plus } from '../icons';
import IconButton from '.';

export default { title: 'react/IconButton' };

const variants: ButtonVariant[] = [
  'primary', 'secondary', 'outline', 'ghost', 'destructive',
];

export const Basic = () => (
  <div className="flex gap-2.5">
    { variants.map(v => (
      <IconButton key={v} variant={v} aria-label="Add"><Plus /></IconButton>
    )) }
  </div>
);

export const Sizes = () => (
  <div className="flex items-center gap-2.5">
    <IconButton size="1" aria-label="Add"><Plus /></IconButton>
    <IconButton size="2" aria-label="Add"><Plus /></IconButton>
    <IconButton size="3" aria-label="Add"><Plus /></IconButton>
    <IconButton size="4" aria-label="Add"><Plus /></IconButton>
  </div>
);
