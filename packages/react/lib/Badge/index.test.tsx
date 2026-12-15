import { createRef } from 'react';
import { render } from '@testing-library/react';

import Badge from './index';

describe('<Badge />', () => {
  it('should render', () => {
    const ref = createRef<HTMLSpanElement>();
    const { unmount, container } = render(<Badge ref={ref}>10</Badge>);
    expect(container).toMatchSnapshot();
    expect(ref.current).toBe(container.firstChild);
    unmount();
  });

  it('should render status variants', () => {
    const { unmount, getByText } = render(
      <>
        <Badge variant="success">Active</Badge>
        <Badge variant="danger">Ended</Badge>
      </>
    );
    expect(getByText('Active').className).toContain('text-success');
    expect(getByText('Ended').getAttribute('data-variant')).toBe('danger');
    unmount();
  });
});
