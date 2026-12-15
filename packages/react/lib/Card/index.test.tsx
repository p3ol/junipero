import { render } from '@testing-library/react';

import * as Card from '.';

describe('<Card />', () => {
  it('should render', () => {
    const { container, unmount } = render(<Card.Root />);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should render every part', () => {
    const { getByText, getByRole, unmount } = render(
      <Card.Root>
        <Card.Header>
          <Card.Title>Conversion rate</Card.Title>
          <Card.Description>Last 30 days</Card.Description>
        </Card.Header>
        <Card.Content>4.8%</Card.Content>
        <Card.Footer>
          <button>View details</button>
        </Card.Footer>
      </Card.Root>
    );
    expect(getByRole('heading', { name: 'Conversion rate' })).toBeTruthy();
    expect(getByText('Last 30 days').dataset.slot).toBe('card-description');
    expect(getByText('4.8%').dataset.slot).toBe('card-content');
    expect(getByText('View details').parentElement.dataset.slot)
      .toBe('card-footer');
    unmount();
  });

  it('should allow to render as another element', () => {
    const { getByRole, unmount } = render(
      <Card.Root asChild className="custom">
        <section aria-label="Stats">
          <Card.Title asChild><h2>Title</h2></Card.Title>
        </section>
      </Card.Root>
    );
    const section = getByRole('region', { name: 'Stats' });
    expect(section.dataset.slot).toBe('card');
    expect(section.className).toContain('bg-card');
    expect(section.className).toContain('custom');
    expect(getByRole('heading', { level: 2 }).dataset.slot)
      .toBe('card-title');
    unmount();
  });
});
