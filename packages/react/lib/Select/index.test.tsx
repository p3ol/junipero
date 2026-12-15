import { createRef, useState } from 'react';
import { act, render, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { reset } from '../../tests/utils';
import * as Field from '../Field';
import * as Select from '.';

const Periods = (props: Select.SelectRootProps) => (
  <Select.Root { ...props }>
    <Select.Trigger data-testid="trigger">
      <Select.Value placeholder="Choose a period" />
    </Select.Trigger>
    <Select.Content>
      <Select.Group>
        <Select.Label>Periods</Select.Label>
        <Select.Item value="weekly">Weekly</Select.Item>
        <Select.Item value="monthly">Monthly</Select.Item>
        <Select.Item value="quarterly">Quarterly</Select.Item>
      </Select.Group>
      <Select.Separator />
      <Select.Item value="custom" disabled>Custom</Select.Item>
    </Select.Content>
  </Select.Root>
);

describe('<Select />', () => {
  it('should render', () => {
    const { container, unmount } = render(<Periods />);
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should open and select an item', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByTestId, getByRole, queryByRole, unmount } = render(
      <Periods onValueChange={onValueChange} />
    );
    const trigger = getByTestId('trigger');

    expect(trigger.hasAttribute('data-placeholder')).toBe(true);
    expect(trigger.textContent).toBe('Choose a period');

    await user.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('data-state')).toBe('open');
    expect(getByRole('listbox')).toBeTruthy();
    expect(getByRole('listbox').getAttribute('data-slot'))
      .toBe('select-content');
    expect(getByRole('option', { name: 'Custom' })
      .hasAttribute('data-disabled')).toBe(true);

    await user.click(getByRole('option', { name: 'Monthly' }));
    expect(queryByRole('listbox')).toBeNull();
    expect(trigger.textContent).toBe('Monthly');
    expect(trigger.hasAttribute('data-placeholder')).toBe(false);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(
      'monthly', { valid: true, dirty: true }
    );
    unmount();
  });

  it('should show a check on the selected item', async () => {
    const user = userEvent.setup();
    const { getByTestId, getByRole, unmount } = render(
      <Periods defaultValue="monthly" />
    );

    await user.click(getByTestId('trigger'));
    const selected = getByRole('option', { name: 'Monthly' });
    expect(selected.getAttribute('aria-selected')).toBe('true');
    expect(selected.querySelector('[data-slot=select-item-indicator]'))
      .toBeTruthy();
    expect(getByRole('option', { name: 'Weekly' })
      .querySelector('[data-slot=select-item-indicator]')).toBeNull();
    unmount();
  });

  it('should align every option whether it is selected or not', async () => {
    const user = userEvent.setup();
    const { getByTestId, getAllByRole, getByRole, unmount } = render(
      <Periods defaultValue="monthly" />
    );
    await user.click(getByTestId('trigger'));
    getAllByRole('option').forEach(option => {
      expect(option.className).toContain('pl-8');
    });
    const indicator = getByRole('option', { name: 'Monthly' })
      .querySelector('[data-slot=select-item-indicator]');
    expect(indicator.parentElement.className).toContain('absolute');
    unmount();
  });

  it('should be usable with the keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByTestId, queryByRole, unmount } = render(
      <Periods onValueChange={onValueChange} />
    );
    const trigger = getByTestId('trigger');

    trigger.focus();
    await user.keyboard('{Enter}');
    expect(queryByRole('listbox')).toBeTruthy();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(queryByRole('listbox')).toBeNull();
    expect(onValueChange).toHaveBeenCalledWith('monthly', expect.anything());
    expect(document.activeElement).toBe(trigger);

    await user.keyboard('{ArrowDown}');
    expect(queryByRole('listbox')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(queryByRole('listbox')).toBeNull();
    expect(trigger.textContent).toBe('Monthly');
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByTestId, getByRole, rerender, unmount } = render(
      <Periods value="weekly" onValueChange={onValueChange} />
    );
    const trigger = getByTestId('trigger');

    await user.click(trigger);
    await user.click(getByRole('option', { name: 'Quarterly' }));
    expect(onValueChange).toHaveBeenCalledWith('quarterly', expect.anything());
    expect(trigger.textContent).toBe('Weekly');

    rerender(<Periods value="monthly" onValueChange={onValueChange} />);
    expect(trigger.textContent).toBe('Monthly');
    unmount();
  });

  it('should allow to work as a controlled field', async () => {
    const user = userEvent.setup();

    const Controlled = () => {
      const [value, setValue] = useState('weekly');

      return (
        <>
          <p>Value: { value }</p>
          <Periods value={value} onValueChange={setValue} />
        </>
      );
    };

    const { getByTestId, getByRole, getByText, unmount } = render(
      <Controlled />
    );

    await user.click(getByTestId('trigger'));
    await user.click(getByRole('option', { name: 'Quarterly' }));
    expect(getByText('Value: quarterly')).toBeTruthy();
    expect(getByTestId('trigger').textContent).toBe('Quarterly');
    unmount();
  });

  it('should not open when disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByTestId, queryByRole, unmount } = render(
      <Periods disabled defaultValue="weekly" onValueChange={onValueChange} />
    );
    const trigger = getByTestId('trigger');

    expect(trigger.hasAttribute('disabled')).toBe(true);
    expect(trigger.hasAttribute('data-disabled')).toBe(true);
    await user.click(trigger);
    expect(queryByRole('listbox')).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const user = userEvent.setup();
    const { getByTestId, getByRole, getByText, queryByText, unmount } = render(
      <Field.Root required>
        <Field.Label>Period</Field.Label>
        <Periods onValidate={v => v === 'weekly'} />
        <Field.Description>Billing period</Field.Description>
        <Field.Message>Only weekly is allowed</Field.Message>
      </Field.Root>
    );
    const trigger = getByTestId('trigger');

    expect(getByText('Period').getAttribute('for')).toBe(trigger.id);
    expect(trigger.getAttribute('aria-required')).toBe('true');
    expect(trigger.getAttribute('aria-describedby'))
      .toContain(getByText('Billing period').id);

    await user.click(trigger);
    await user.click(getByRole('option', { name: 'Monthly' }));
    await user.click(document.body);
    trigger.blur();
    await user.click(document.body);

    expect(getByText('Only weekly is allowed')).toBeTruthy();
    expect(queryByText('Billing period')).toBeNull();
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.hasAttribute('data-invalid')).toBe(true);
    unmount();
  });

  it('should force the invalid state', () => {
    const { getByTestId, unmount } = render(<Periods invalid />);
    expect(getByTestId('trigger').getAttribute('aria-invalid')).toBe('true');
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const { getByTestId, getByRole, unmount } = render(
      <form ref={form}>
        <Periods defaultValue="weekly" name="period" />
      </form>
    );
    const trigger = getByTestId('trigger');

    await user.click(trigger);
    await user.click(getByRole('option', { name: 'Quarterly' }));
    expect(trigger.textContent).toBe('Quarterly');
    expect(trigger.hasAttribute('data-dirty')).toBe(true);
    expect(new FormData(form.current).get('period')).toBe('quarterly');

    await reset(form.current);
    expect(trigger.textContent).toBe('Weekly');
    expect(trigger.hasAttribute('data-dirty')).toBe(false);
    unmount();
  });

  it('should apply sizes and forward its ref', () => {
    const ref = createRef<HTMLButtonElement>();
    const { unmount } = render(
      <Select.Root>
        <Select.Trigger ref={ref} size="3">
          <Select.Value />
        </Select.Trigger>
      </Select.Root>
    );
    expect(ref.current.tagName).toBe('BUTTON');
    expect(ref.current.className).toContain('control-3');
    unmount();
  });

  describe('pagination', () => {
    let intersect: () => void;

    beforeEach(() => {
      vi.stubGlobal('IntersectionObserver', class {
        callback: IntersectionObserverCallback;

        constructor (callback: IntersectionObserverCallback) {
          this.callback = callback;
        }

        observe () {
          intersect = () => this.callback([
            { isIntersecting: true } as IntersectionObserverEntry,
          ], this as unknown as IntersectionObserver);
        }

        disconnect () {}
      });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    const Paginated = ({
      onLoadMore,
    }: { onLoadMore: (page: number) => void }) => {
      const [items, setItems] = useState(['Item 1', 'Item 2']);
      const [hasMore, setHasMore] = useState(true);

      return (
        <Select.Root>
          <Select.Trigger data-testid="trigger">
            <Select.Value placeholder="Choose" />
          </Select.Trigger>
          <Select.Content
            hasMore={hasMore}
            noMoreOptionsEnabled
            onLoadMore={async page => {
              onLoadMore(page);
              await Promise.resolve();
              setItems(i => i.concat(`Item ${i.length + 1}`));
              setHasMore(page < 3);
            }}
          >
            { items.map(item => (
              <Select.Item key={item} value={item}>{ item }</Select.Item>
            )) }
          </Select.Content>
        </Select.Root>
      );
    };

    it('should load the next page when reaching the end of the list ' +
      'and keep the page across openings', async () => {
      const user = userEvent.setup();
      const onLoadMore = vi.fn();
      const { getByTestId, getByRole, queryByRole, unmount } = render(
        <Paginated onLoadMore={onLoadMore} />
      );

      await user.click(getByTestId('trigger'));
      act(() => intersect());
      expect(onLoadMore).toHaveBeenLastCalledWith(2);
      await waitFor(() => (
        expect(getByRole('option', { name: 'Item 3' })).toBeTruthy()
      ));

      await user.keyboard('{Escape}');
      expect(queryByRole('listbox')).toBeNull();

      await user.click(getByTestId('trigger'));
      act(() => intersect());
      expect(onLoadMore).toHaveBeenLastCalledWith(3);
      await waitFor(() => (
        expect(getByRole('option', { name: 'Item 4' })).toBeTruthy()
      ));
      expect(onLoadMore).toHaveBeenCalledTimes(2);
      expect(getByRole('listbox').textContent).toContain('No more options');
      unmount();
    });
  });

  describe('page buttons', () => {
    const Paged = ({
      onPageChange,
    }: { onPageChange: (page: number) => Promise<void> | void }) => {
      const [page, setPage] = useState(1);

      return (
        <Select.Root>
          <Select.Trigger data-testid="trigger">
            <Select.Value placeholder="Choose" />
          </Select.Trigger>
          <Select.Content>
            { [1, 2].map(i => (
              <Select.Item key={i} value={`${page}.${i}`}>
                { `Item ${page}.${i}` }
              </Select.Item>
            )) }
            <Select.Pagination
              total={6}
              pageSize={2}
              onPageChange={async next => {
                await onPageChange(next);
                setPage(next);
              }}
            />
          </Select.Content>
        </Select.Root>
      );
    };

    it('should render page buttons below the options and change page',
      async () => {
        const user = userEvent.setup();
        const onPageChange = vi.fn();
        const { getByTestId, getByRole, getByText, unmount } = render(
          <Paged onPageChange={onPageChange} />
        );

        await user.click(getByTestId('trigger'));
        const listbox = getByRole('listbox');
        const footer = listbox
          .querySelector('[data-slot="select-pagination"]');
        const viewport = listbox
          .querySelector('[data-slot="select-viewport"]');
        expect(footer).toBeTruthy();
        expect(viewport.contains(footer)).toBe(false);
        expect(getByText('Page 1 of 3')).toBeTruthy();
        expect(getByRole('button', { name: 'Previous page' }))
          .toHaveProperty('disabled', true);

        await user.click(getByRole('button', { name: 'Next page' }));
        expect(onPageChange).toHaveBeenLastCalledWith(2);
        await waitFor(() => (
          expect(getByRole('option', { name: 'Item 2.1' })).toBeTruthy()
        ));
        expect(getByText('Page 2 of 3')).toBeTruthy();
        expect(getByRole('listbox')).toBeTruthy();
        unmount();
      });

    it('should disable the buttons while the page is loading', async () => {
      const user = userEvent.setup();
      let resolve: () => void;
      const { getByTestId, getByRole, unmount } = render(
        <Paged
          onPageChange={() => new Promise<void>(r => {
            resolve = r;
          })}
        />
      );

      await user.click(getByTestId('trigger'));
      await user.click(getByRole('button', { name: 'Next page' }));
      expect(getByRole('button', { name: 'Next page' }))
        .toHaveProperty('disabled', true);
      expect(getByRole('listbox')
        .querySelector('[data-slot="select-pagination"]')
        .hasAttribute('data-loading')).toBe(true);

      await act(async () => resolve());
      expect(getByRole('button', { name: 'Next page' }))
        .toHaveProperty('disabled', false);
      unmount();
    });

    it('should change page with PageDown and PageUp and keep it across ' +
      'openings', async () => {
      const user = userEvent.setup();
      const onPageChange = vi.fn();
      const { getByTestId, getByRole, getByText, unmount } = render(
        <Paged onPageChange={onPageChange} />
      );

      await user.click(getByTestId('trigger'));
      await user.keyboard('{PageDown}');
      await waitFor(() => expect(getByText('Page 2 of 3')).toBeTruthy());
      await user.keyboard('{PageDown}');
      await waitFor(() => expect(getByText('Page 3 of 3')).toBeTruthy());
      await user.keyboard('{PageUp}');
      await waitFor(() => expect(getByText('Page 2 of 3')).toBeTruthy());
      expect(onPageChange.mock.calls).toEqual([[2], [3], [2]]);

      await user.keyboard('{Escape}');
      await user.click(getByTestId('trigger'));
      expect(getByRole('listbox')).toBeTruthy();
      expect(getByText('Page 2 of 3')).toBeTruthy();
      unmount();
    });
  });
});
