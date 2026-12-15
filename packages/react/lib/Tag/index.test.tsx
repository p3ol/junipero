import { createRef, useState } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Tag from './index';

describe('<Tag />', () => {
  it('should render', () => {
    const ref = createRef<HTMLSpanElement>();
    const { unmount, container } = render(<Tag ref={ref}>New</Tag>);
    expect(container).toMatchSnapshot();
    expect(ref.current).toBe(container.firstChild);
    unmount();
  });

  it('should be removable', async () => {
    const Comp = () => {
      const [items, setItems] = useState(['Item 1', 'Item 2', 'Item 3']);

      const onRemove = (item: string) => {
        setItems(items.filter(i => i !== item));
      };

      return items.map(item => (
        <Tag key={item} onRemove={onRemove.bind(null, item)}>{ item }</Tag>
      ));
    };

    const user = userEvent.setup();
    const { unmount, container, getByRole } = render(<Comp />);
    expect(container).toMatchSnapshot();

    await user.click(getByRole('button', { name: 'Remove Item 1' }));
    expect(container.textContent).toBe('Item 2Item 3');

    unmount();
  });
});
