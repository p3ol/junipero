import { render } from '@testing-library/react';

import { X } from '../icons';
import IconButton from './';

describe('<IconButton />', () => {
  it('should render', () => {
    const { container, unmount } = render(
      <IconButton aria-label="Close" variant="ghost"><X /></IconButton>
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should be square instead of padded', () => {
    const { container, unmount } = render(
      <IconButton aria-label="Close"><X /></IconButton>
    );
    const button = container.querySelector('button');
    expect(button.className).toContain('w-(--control-height)');
    expect(button.className).not.toContain('px-(--control-padding-x)');
    expect(button.getAttribute('data-slot')).toBe('icon-button');
    unmount();
  });
});
