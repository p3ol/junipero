import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import TouchableZone from '.';

describe('<TouchableZone />', () => {
  it('should display', () => {
    const ref = createRef<HTMLButtonElement>();
    const { container, unmount } = render(<TouchableZone ref={ref} />);

    expect(ref.current).toBe(
      container.querySelector('[data-slot="touchable-zone"]')
    );
    expect(ref.current.tagName).toBe('BUTTON');
    expect(ref.current.type).toBe('button');
    unmount();
  });

  it('should trigger onClick event on click', async () => {
    const user = userEvent.setup();
    const onClickMock = vi.fn();
    const { unmount } = render(
      <TouchableZone onClick={onClickMock}>Add image</TouchableZone>
    );

    await user.click(screen.getByRole('button', { name: 'Add image' }));

    expect(onClickMock).toHaveBeenCalled();
    unmount();
  });

  it('should not trigger onClick when disabled', async () => {
    const user = userEvent.setup();
    const onClickMock = vi.fn();
    const { unmount } = render(
      <TouchableZone disabled onClick={onClickMock}>Add image</TouchableZone>
    );

    await user.click(screen.getByRole('button', { name: 'Add image' }));

    expect(onClickMock).not.toHaveBeenCalled();
    unmount();
  });

  it('should render children', () => {
    const { container, unmount } = render(
      <TouchableZone>
        <span className="subContent">
          sub content
        </span>
      </TouchableZone>
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render its child with asChild', () => {
    const { container, unmount } = render(
      <TouchableZone asChild>
        <a href="#add">Add image</a>
      </TouchableZone>
    );
    const link = container.querySelector('a');

    expect(link.dataset.slot).toBe('touchable-zone');
    expect(link.getAttribute('type')).toBeNull();
    expect(screen.getByRole('link', { name: 'Add image' })).toBe(link);
    unmount();
  });
});
