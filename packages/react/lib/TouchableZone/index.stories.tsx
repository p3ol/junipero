import { Plus } from '../icons';
import TouchableZone from './index';

export default { title: 'react/TouchableZone' };

export const Basic = () => (
  <TouchableZone className="h-32 w-88">
    <Plus />
    <span>Add image</span>
  </TouchableZone>
);

export const Disabled = () => (
  <TouchableZone disabled className="h-32 w-88">
    <Plus />
    <span>Add image</span>
  </TouchableZone>
);

export const AsLink = () => (
  <TouchableZone asChild className="h-32 w-88">
    <a href="#add-image">
      <Plus />
      <span>Add image</span>
    </a>
  </TouchableZone>
);
