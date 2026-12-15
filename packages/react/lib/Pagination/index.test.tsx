import { useState } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import * as Pagination from '.';

const summary = ({ from, to, total }: Pagination.PaginationSummaryInfo) =>
  `${from}–${to} of ${total} paywalls`;

describe('<Pagination />', () => {
  it('should render', () => {
    const { container, unmount } = render(
      <Pagination.Root total={48} pageSize={5} aria-label="Pagination">
        <Pagination.Summary>{ summary }</Pagination.Summary>
        <Pagination.Controls>
          <Pagination.Previous aria-label="Previous page" />
          <Pagination.Next aria-label="Next page" />
        </Pagination.Controls>
      </Pagination.Root>
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should navigate between pages when uncontrolled', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const { getByText, getByRole, unmount } = render(
      <Pagination.Root total={12} pageSize={5} onPageChange={onPageChange}>
        <Pagination.Summary>{ summary }</Pagination.Summary>
        <Pagination.Previous aria-label="Previous page" />
        <Pagination.Next aria-label="Next page" />
      </Pagination.Root>
    );
    const previous = getByRole('button', { name: 'Previous page' });
    const next = getByRole('button', { name: 'Next page' });

    expect(getByText('1–5 of 12 paywalls')).toBeTruthy();
    expect((previous as HTMLButtonElement).disabled).toBe(true);

    await user.click(next);
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(getByText('6–10 of 12 paywalls')).toBeTruthy();

    await user.click(next);
    expect(getByText('11–12 of 12 paywalls')).toBeTruthy();
    expect((next as HTMLButtonElement).disabled).toBe(true);

    await user.click(previous);
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    const Comp = () => {
      const [page, setPage] = useState(3);

      return (
        <Pagination.Root
          page={page}
          total={100}
          onPageChange={p => {
            onPageChange(p);
            setPage(p);
          }}
        >
          <Pagination.Summary>
            { ({ page: p, pageCount }) => `${p}/${pageCount}` }
          </Pagination.Summary>
          <Pagination.Previous aria-label="Previous page" />
        </Pagination.Root>
      );
    };

    const { getByText, getByRole, unmount } = render(<Comp />);
    expect(getByText('3/10')).toBeTruthy();
    await user.click(getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(getByText('2/10')).toBeTruthy();
    unmount();
  });

  it('should render page buttons with ellipsis', async () => {
    const user = userEvent.setup();
    const { getAllByRole, getByRole, unmount } = render(
      <Pagination.Root total={200} defaultPage={10}>
        <Pagination.Pages />
      </Pagination.Root>
    );
    expect(getAllByRole('button').map(b => b.textContent))
      .toEqual(['1', '9', '10', '11', '20']);
    expect(getByRole('button', { name: '10' }).getAttribute('aria-current'))
      .toBe('page');
    await user.click(getByRole('button', { name: '20' }));
    expect(getByRole('button', { name: '20' }).getAttribute('aria-current'))
      .toBe('page');
    expect(getAllByRole('button').map(b => b.textContent))
      .toEqual(['1', '16', '17', '18', '19', '20']);
    unmount();
  });

  it('should disable every control', () => {
    const { getAllByRole, unmount } = render(
      <Pagination.Root total={50} defaultPage={2} disabled>
        <Pagination.Previous aria-label="Previous page" />
        <Pagination.Pages />
        <Pagination.Next aria-label="Next page" />
      </Pagination.Root>
    );
    expect(getAllByRole('button')
      .every(b => (b as HTMLButtonElement).disabled)).toBe(true);
    unmount();
  });

  it('should compute pagination ranges', () => {
    expect(Pagination.getPaginationRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(Pagination.getPaginationRange(1, 10))
      .toEqual([1, 2, 3, 4, 5, 'ellipsis', 10]);
    expect(Pagination.getPaginationRange(5, 10))
      .toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
    expect(Pagination.getPaginationRange(9, 10))
      .toEqual([1, 'ellipsis', 6, 7, 8, 9, 10]);
  });
});
