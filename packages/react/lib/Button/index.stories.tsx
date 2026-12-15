import type { ButtonVariant } from '.';
import { ChevronRight, Plus } from '../icons';
import Button from '.';

export default { title: 'react/Button' };

const variants: ButtonVariant[] = [
  'primary', 'secondary', 'outline', 'ghost', 'destructive', 'link',
];

export const Basic = () => (
  <div className="flex gap-2.5">
    { variants.map(v => <Button key={v} variant={v}>Button</Button>) }
  </div>
);

export const Disabled = () => (
  <div className="flex gap-2.5">
    { variants.map(v => <Button key={v} variant={v} disabled>Button</Button>) }
  </div>
);

export const Loading = () => (
  <div className="flex gap-2.5">
    { variants.map(v => <Button key={v} variant={v} loading>Button</Button>) }
  </div>
);

export const Sizes = () => (
  <div className="flex items-center gap-4">
    <Button size="1">Size 1</Button>
    <Button size="1" variant="outline">Size 1</Button>
    <Button size="2">Size 2</Button>
    <Button size="2" variant="outline">Size 2</Button>
    <Button size="3">Size 3</Button>
    <Button size="3" variant="outline">Size 3</Button>
    <Button size="4">Size 4</Button>
    <Button size="4" variant="outline">Size 4</Button>
  </div>
);

export const WithIcons = () => (
  <div className="flex gap-2.5">
    <Button><Plus />New offer</Button>
    <Button variant="outline">Next<ChevronRight /></Button>
  </div>
);

export const AsLink = () => (
  <Button asChild variant="secondary">
    <a href="https://poool.fr">Visit Poool</a>
  </Button>
);
