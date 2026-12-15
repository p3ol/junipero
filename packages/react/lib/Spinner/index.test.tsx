import { render } from '@testing-library/react';

import Spinner from './index';

describe('<Spinner />', () => {
  it('should render', () => {
    const { container, unmount } = render(<Spinner />);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should allow to change the size', () => {
    const { container, unmount } = render(<Spinner size={32} />);
    expect(container.querySelector('svg').getAttribute('width')).toBe('32');
    unmount();
  });

  it('should be announced as loading', () => {
    const { getByRole, unmount } = render(<Spinner />);
    expect(getByRole('status').getAttribute('aria-label')).toBe('Loading');
    unmount();
  });
});
