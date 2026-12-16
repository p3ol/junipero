import { createRef, useEffect, useReducer, useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { configMocks, mockIntersectionObserver } from 'jsdom-testing-mocks';
import { cloneDeep, mockState, set } from '@junipero/core';
import userEvent from '@testing-library/user-event';

import { blur, focus, reset, sleep } from '../../tests/utils';
import * as Field from '../Field';
import * as TextField from '../TextField';
import * as Combobox from '.';

configMocks({ act });
const io = mockIntersectionObserver();

const OPTIONS = ['Item 1', 'Item 2', 'Item 3'];

const getInput = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[role=combobox]');

const getBox = (container: HTMLElement) =>
  container.querySelector<HTMLDivElement>('[data-slot=combobox]');

const getTags = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-slot=tag]'))
    .map(t => t.textContent);

const getValue = (container: HTMLElement) =>
  container.querySelector('[data-slot=combobox-value]')?.textContent;

const getOptions = () =>
  screen.queryAllByRole('option').map(o => o.textContent);

describe('<Combobox.Root />', () => {
  it('should render', () => {
    const { unmount, container } = render(
      <Combobox.Root placeholder="Name" options={OPTIONS} autoFocus />
    );
    expect(container).toMatchSnapshot();
    expect(document.activeElement).toBe(getInput(container));
    expect(getOptions()).toEqual(OPTIONS);
    unmount();
  });

  it('should allow to render without a placeholder', () => {
    const { unmount, container } = render(
      <Combobox.Root options={OPTIONS} />
    );
    expect(getInput(container).hasAttribute('placeholder')).toBe(false);
    expect(screen.queryByRole('listbox')).toBeNull();
    unmount();
  });

  it('should expose combobox a11y attributes', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root placeholder="Name" options={OPTIONS} />
    );
    const input = getInput(container);

    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.getAttribute('aria-haspopup')).toBe('listbox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    expect(input.hasAttribute('aria-controls')).toBe(false);

    await user.click(input);
    const listbox = screen.getByRole('listbox');
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-controls')).toBe(listbox.id);
    expect(getBox(container).getAttribute('data-state')).toBe('open');

    await user.keyboard('{ArrowDown}');
    const first = screen.getByRole('option', { name: 'Item 1' });
    expect(input.getAttribute('aria-activedescendant')).toBe(first.id);
    expect(first.hasAttribute('data-highlighted')).toBe(true);

    await user.keyboard('{End}');
    expect(input.getAttribute('aria-activedescendant'))
      .toBe(screen.getByRole('option', { name: 'Item 3' }).id);

    await user.keyboard('{Home}');
    expect(input.getAttribute('aria-activedescendant')).toBe(first.id);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
    unmount();
  });

  it('should allow to clear a single value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container, getByRole } = render(
      <Combobox.Root
        placeholder="Name"
        defaultValue="Item 1"
        options={OPTIONS}
        onValueChange={onValueChange}
      />
    );
    expect(getValue(container)).toBe('Item 1');
    expect(getInput(container).hasAttribute('placeholder')).toBe(false);

    await user.click(getByRole('button', { name: 'Clear' }));
    expect(getValue(container)).toBeUndefined();
    expect(getInput(container).getAttribute('placeholder')).toBe('Name');
    expect(document.activeElement).toBe(getInput(container));
    expect(onValueChange).toHaveBeenCalledWith(null, expect.anything());

    unmount();
  });

  it('should render multiple values', async () => {
    const user = userEvent.setup();
    const { unmount, container, getByRole } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        defaultValue={['Item 1', 'Item 2']}
        multiple
        autoFocus
      />
    );
    expect(getTags(container)).toEqual(['Item 1', 'Item 2']);

    await user.click(getByRole('button', { name: 'Remove Item 2' }));
    expect(getTags(container)).toEqual(['Item 1']);

    await user.click(getInput(container));
    expect(getOptions()).toEqual(['Item 2', 'Item 3']);
    await user.click(screen.getByRole('option', { name: 'Item 3' }));
    expect(getTags(container)).toEqual(['Item 1', 'Item 3']);
    expect(getOptions()).toEqual(['Item 2']);
    expect(screen.getByRole('listbox').getAttribute('aria-multiselectable'))
      .toBe('true');

    unmount();
  });

  it('should allow to clear multiple values at once', async () => {
    const user = userEvent.setup();
    const { unmount, container, getByRole } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        defaultValue={['Item 1', 'Item 2']}
        multiple
        autoFocus
      />
    );
    expect(getTags(container)).toEqual(['Item 1', 'Item 2']);

    await user.click(getByRole('button', { name: 'Clear' }));
    expect(getTags(container)).toEqual([]);

    unmount();
  });

  it('should be invalid if validation fails', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        onValidate={() => false}
        autoFocus
      />
    );

    await user.click(screen.getByRole('option', { name: 'Item 1' }));
    await blur(getInput(container));
    expect(getInput(container).getAttribute('aria-invalid')).toBe('true');
    expect(getBox(container).hasAttribute('data-invalid')).toBe(true);
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <form ref={form}>
        <Combobox.Root
          name="name"
          defaultValue="John"
          options={['John', 'David']}
          onValueChange={onValueChange}
        />
      </form>
    );

    await user.click(getInput(container));
    await user.click(screen.getByRole('option', { name: 'David' }));
    await blur(getInput(container));

    expect(getValue(container)).toBe('David');
    expect(new FormData(form.current).get('name')).toBe('David');
    expect(onValueChange).toHaveBeenLastCalledWith(
      'David', expect.objectContaining({ dirty: true })
    );

    await reset(form.current);
    expect(getValue(container)).toBe('John');
    expect(getInput(container).hasAttribute('data-dirty')).toBe(false);

    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const user = userEvent.setup();
    const { unmount, container, getByText, queryByText } = render(
      <Field.Root>
        <Field.Label>Name</Field.Label>
        <Combobox.Root
          placeholder="Name"
          defaultValue="Marc"
          onValidate={() => false}
          options={['Marc', 'Linda']}
        />
        <Field.Description>Enter your name</Field.Description>
        <Field.Message>Name is invalid</Field.Message>
      </Field.Root>
    );
    const input = getInput(container);

    expect(getByText('Name').getAttribute('for')).toBe(input.id);
    expect(input.getAttribute('aria-describedby'))
      .toContain(getByText('Enter your name').id);

    await user.click(input);
    await user.click(screen.getByRole('option', { name: 'Linda' }));
    expect(queryByText('Name is invalid')).toBeNull();
    await blur(input);

    expect(getValue(container)).toBe('Linda');
    expect(getByText('Name is invalid')).toBeTruthy();
    expect(queryByText('Enter your name')).toBeNull();
    unmount();
  });

  it('should not allow to change value when disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container, queryByRole } = render(
      <Combobox.Root
        defaultValue="Marc"
        options={['Marc', 'Linda']}
        onValueChange={onValueChange}
        disabled
      />
    );

    await user.click(getBox(container));
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(queryByRole('button', { name: 'Clear' })).toBeNull();
    expect(getInput(container).disabled).toBe(true);
    expect(getBox(container).hasAttribute('data-disabled')).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();

    unmount();
  });

  it('should allow to render the options inside a container', async () => {
    const user = userEvent.setup();
    const portal = document.createElement('div');
    document.body.appendChild(portal);
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        container={portal}
      />
    );

    await user.click(getInput(container));
    expect(portal.querySelector('[data-slot=combobox-content]')).toBeTruthy();
    expect(portal.querySelectorAll('[role=option]').length).toBe(3);

    unmount();
    portal.remove();
  });

  it('should allow to search for an existing value', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        searchThreshold={0}
        autoFocus
      />
    );

    await user.type(getInput(container), 'Item 3');
    expect(getOptions()).toEqual(['Item 3']);

    await user.clear(getInput(container));
    expect(getOptions()).toEqual(OPTIONS);

    await user.type(getInput(container), 'nothing');
    expect(getOptions()).toEqual([]);
    expect(screen.getByText('No options')).toBeTruthy();

    unmount();
  });

  it('should allow to search for an external value', async () => {
    const user = userEvent.setup();
    let resolveSearch: (value: string[]) => void;
    const onSearch = vi.fn(() => new Promise<string[]>(resolve => {
      resolveSearch = resolve;
    }));
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        searchThreshold={0}
        onSearch={onSearch}
        onValueChange={onValueChange}
        autoFocus
      />
    );

    await user.type(getInput(container), 'I');
    await sleep(1);
    expect(onSearch).not.toHaveBeenCalled();

    await user.type(getInput(container), 'tem');
    await sleep(1);
    expect(onSearch).toHaveBeenLastCalledWith('Item');
    expect(onSearch).not.toHaveBeenCalledWith('I');
    expect(container.querySelector('[data-slot=spinner]')).toBeTruthy();

    await act(async () => resolveSearch(['Item 4']));
    expect(container.querySelector('[data-slot=spinner]')).toBeNull();
    expect(getOptions()).toEqual(['Item 4']);

    await user.click(screen.getByRole('option', { name: 'Item 4' }));
    expect(getValue(container)).toBe('Item 4');
    expect(onValueChange).toHaveBeenCalledWith('Item 4', expect.anything());

    unmount();
  });

  it('should debounce external searches', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn(() => Promise.resolve(['Item 4']));
    const { unmount, container } = render(
      <Combobox.Root
        options={OPTIONS}
        searchThreshold={50}
        onSearch={onSearch}
        autoFocus
      />
    );

    await user.type(getInput(container), 'Item');
    expect(onSearch).not.toHaveBeenCalled();
    await sleep(60);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('Item');
    expect(getOptions()).toEqual(['Item 4']);

    unmount();
  });

  it('should allow arbitrary values', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        allowArbitraryItems
        autoFocus
        multiple
      />
    );

    await user.type(getInput(container), 'Item 4{Enter}');
    expect(getTags(container)).toEqual(['Item 4']);
    expect(getInput(container).value).toBe('');
    expect(document.activeElement).toBe(getInput(container));

    unmount();
  });

  it('should allow to delete items when hitting backspace', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        options={OPTIONS}
        defaultValue={['Item 1', 'Item 2', 'Item 4']}
        multiple
        autoFocus
      />
    );
    const selectedTag = () => container
      .querySelector('[data-slot=tag][data-selected]')?.textContent;

    await user.click(getInput(container));

    await user.keyboard('{Backspace}');
    expect(selectedTag()).toBe('Item 4');

    await user.keyboard('{Backspace}');
    expect(getTags(container)).toEqual(['Item 1', 'Item 2']);
    expect(selectedTag()).toBeUndefined();

    await user.keyboard('{ArrowLeft}');
    expect(selectedTag()).toBe('Item 2');

    await user.keyboard('{ArrowLeft}');
    expect(selectedTag()).toBe('Item 1');

    await user.keyboard('{ArrowRight}');
    expect(selectedTag()).toBe('Item 2');

    await user.keyboard('{ArrowRight}');
    expect(selectedTag()).toBeUndefined();

    unmount();
  });

  it('should not remove field previous values while hitting ' +
    'backspace, if search isnt empty', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        options={['Item 1', 'Item 2']}
        defaultValue={['Item 1']}
        multiple
      />
    );

    await user.click(getInput(container));
    await user.type(getInput(container), 'Item');
    expect(getInput(container).value).toBe('Item');

    await user.keyboard('{Backspace>4/}');
    expect(getInput(container).value).toBe('');
    expect(getTags(container)).toEqual(['Item 1']);
    expect(container.querySelector('[data-slot=tag][data-selected]'))
      .toBeNull();

    unmount();
  });

  it('should allow to use object options and display custom titles on a ' +
    'controlled field', async () => {
    const user = userEvent.setup();

    const ControlledField = () => {
      const [value, setValue] = useState<Combobox.ComboboxValue>('Item 1');

      return (
        <>
          <p>Value: { String(value) }</p>
          <Combobox.Root
            value={value}
            placeholder="Type a name"
            options={[
              'Item 1',
              'Item 2',
              { title: 'Item 3', value: 'item-3' },
            ]}
            parseTitle={o => '' + (
              (o as Combobox.ComboboxOptionObject).title || o
            )}
            parseValue={o => (o as Combobox.ComboboxOptionObject).value || o}
            onValueChange={v => setValue(v as Combobox.ComboboxValue)}
          />
        </>
      );
    };

    const { unmount, container, getByText } = render(<ControlledField />);

    await user.click(getInput(container));
    await user.click(screen.getByRole('option', { name: 'Item 3' }));

    expect(getByText('Value: item-3')).toBeTruthy();
    expect(getValue(container)).toBe('Item 3');

    unmount();
  });

  it('should use title/value of object options by default', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <Combobox.Root
        defaultValue="monthly"
        options={[
          { title: 'Weekly', value: 'weekly' },
          { title: 'Monthly', value: 'monthly' },
        ]}
        onValueChange={onValueChange}
      />
    );
    expect(getValue(container)).toBe('Monthly');

    await user.click(getInput(container));
    const selected = screen.getByRole('option', { name: 'Monthly' });
    expect(selected.getAttribute('aria-selected')).toBe('true');
    expect(selected.querySelector('[data-slot=icon]')).toBeTruthy();

    await user.click(screen.getByRole('option', { name: 'Weekly' }));
    expect(onValueChange).toHaveBeenCalledWith('weekly', expect.anything());
    expect(getValue(container)).toBe('Weekly');
    expect(screen.queryByRole('listbox')).toBeNull();
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container, rerender } = render(
      <Combobox.Root
        value="Item 1"
        options={OPTIONS}
        onValueChange={onValueChange}
      />
    );

    await user.click(getInput(container));
    await user.click(screen.getByRole('option', { name: 'Item 2' }));
    expect(onValueChange).toHaveBeenCalledWith('Item 2', expect.anything());
    expect(getValue(container)).toBe('Item 1');

    rerender(
      <Combobox.Root
        value="Item 3"
        options={OPTIONS}
        onValueChange={onValueChange}
      />
    );
    expect(getValue(container)).toBe('Item 3');
    unmount();
  });

  it('should render groups', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        multiple
        defaultValue={['access.metrics']}
        options={[
          { title: 'Subscribe', options: [
            { title: 'Subscribe metrics', value: 'subscribe.metrics' },
          ] },
          { title: 'Access', options: [
            { title: 'Access metrics', value: 'access.metrics' },
          ] },
          'Other',
        ]}
      />
    );
    expect(getTags(container)).toEqual(['Access metrics']);

    await user.click(getInput(container));
    const groups = screen.getAllByRole('group');
    expect(groups).toHaveLength(1);
    expect(screen.getByRole('group', { name: 'Subscribe' })).toBeTruthy();
    expect(getOptions()).toEqual(['Subscribe metrics', 'Other']);

    await user.type(getInput(container), 'other');
    expect(screen.queryAllByRole('group')).toHaveLength(0);
    expect(getOptions()).toEqual(['Other']);
    unmount();
  });

  it('should correctly update state values', async () => {
    const user = userEvent.setup();

    interface FormState {
      form: {
        name?: string;
        config?: {
          test?: Combobox.ComboboxValue;
        };
      };
      dirty?: boolean;
    }

    const Form = () => {
      const [state, dispatch] = useReducer(mockState<FormState>, {
        form: {},
      });

      useEffect(() => {
        dispatch({ form: cloneDeep({ name: 'Test' }) });
      }, []);

      const onChange = (name: string, value: unknown) => {
        set(state.form, name, value);
        dispatch({ form: state.form, dirty: true });
      };

      return (
        <>
          <Field.Root>
            <Field.Label>Test</Field.Label>
            <TextField.Root
              id="textfield"
              value={state.form.name || ''}
              placeholder="Test"
              onValueChange={onChange.bind(null, 'name')}
            />
          </Field.Root>
          <Combobox.Root
            id="combobox"
            value={state.form.config?.test || 1}
            options={OPTIONS}
            onValueChange={onChange.bind(null, 'config.test')}
          />
        </>
      );
    };

    const { container, unmount } = render(<Form />);
    expect(getValue(container)).toBe('1');

    await user.type(container.querySelector('#textfield'), '123');
    await user.click(container.querySelector('#combobox'));
    await user.click(screen.getByRole('option', { name: 'Item 3' }));

    expect(container.querySelector<HTMLInputElement>('#textfield').value)
      .toBe('Test123');
    expect(getValue(container)).toBe('Item 3');

    unmount();
  });

  it('should toggle on click if enabled', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root placeholder="Name" toggleClick options={OPTIONS} />
    );
    await user.click(getBox(container));
    expect(screen.queryByRole('listbox')).toBeTruthy();
    await user.click(getBox(container));
    expect(screen.queryByRole('listbox')).toBeNull();
    unmount();
  });

  it('should toggle on click if not searchable', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root placeholder="Name" searchable={false} options={OPTIONS} />
    );
    expect(getInput(container).readOnly).toBe(true);
    expect(getInput(container).getAttribute('aria-autocomplete'))
      .toBe('none');
    await user.click(getBox(container));
    expect(screen.queryByRole('listbox')).toBeTruthy();
    await user.click(getBox(container));
    expect(screen.queryByRole('listbox')).toBeNull();
    unmount();
  });

  it('should not toggle on click if disabled', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root placeholder="Name" toggleClick={false} options={OPTIONS} />
    );
    await user.click(getBox(container));
    expect(screen.queryByRole('listbox')).toBeTruthy();
    await user.click(getBox(container));
    expect(screen.queryByRole('listbox')).toBeTruthy();
    unmount();
  });

  it('should not toggle on click if searchable', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root placeholder="Name" searchable options={OPTIONS} />
    );
    await user.click(getInput(container));
    expect(screen.queryByRole('listbox')).toBeTruthy();
    await user.click(getInput(container));
    expect(screen.queryByRole('listbox')).toBeTruthy();
    unmount();
  });

  it('should toggle on keyboard', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root placeholder="Name" toggleClick options={OPTIONS} />
    );
    await user.click(getBox(container));
    expect(document.activeElement).toBe(getInput(container));
    expect(screen.queryByRole('listbox')).toBeTruthy();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('listbox')).toBeNull();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('listbox')).toBeTruthy();
    unmount();
  });

  it('should support type-ahead when not searchable', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        searchable={false}
        options={['Apple', 'Banana', 'Blueberry']}
      />
    );
    await focus(getInput(container));
    await user.keyboard('bl');
    expect(getInput(container).value).toBe('');
    expect(getInput(container).getAttribute('aria-activedescendant'))
      .toBe(screen.getByRole('option', { name: 'Blueberry' }).id);
    await user.keyboard('{Enter}');
    expect(getValue(container)).toBe('Blueberry');
    unmount();
  });

  it('should add a value when focus out if ' +
    'allowArbitraryItems is true', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Type a name"
        allowArbitraryItems
        multiple
      />
    );
    const input = getInput(container);
    await focus(input);
    await user.type(input, 'Item 4');
    await blur(input);

    expect(getTags(container)).toEqual(['Item 4']);
    expect(input.value).toBe('');
    expect(screen.queryByText('No options')).toBeNull();
    unmount();
  });

  it('should not show an empty list when noOptionsEnabled is false', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root noOptionsEnabled={false} allowArbitraryItems />
    );
    await user.click(getInput(container));
    expect(screen.queryByText('No options')).toBeNull();
    expect(container.querySelector('[data-slot=icon]')).toBeNull();
    unmount();
  });

  it('should allow to load more data on scroll', async () => {
    const onLoadMoreSpy = vi.fn();

    const Form = () => {
      const [options, setOptions] = useState<string[]>(
        Array.from({ length: 10 }).map((_, i) => `Item ${i + 1}`)
      );

      const onLoadMore = async (page: number) => {
        onLoadMoreSpy(page);

        if (page <= 2) {
          await new Promise(resolve => setTimeout(resolve, 10));
          setOptions(o => o.concat(
            Array
              .from({ length: 10 })
              .map((_, i) => `Item ${i + o.length + 1}`)
          ));
        }
      };

      return (
        <Combobox.Root
          placeholder="Type a name"
          options={options}
          onLoadMore={onLoadMore}
          hasMore={options.length < 20}
        />
      );
    };

    const { unmount, container } = render(<Form />);

    fireEvent.click(getInput(container));
    expect(getOptions()).toHaveLength(10);

    const sentinel = document
      .querySelector<HTMLElement>('[data-slot=combobox-load-more]');
    act(() => io.enterNode(sentinel));
    expect(onLoadMoreSpy).toHaveBeenCalledWith(2);
    expect(screen.getByText('Loading more options…')).toBeTruthy();

    await sleep(20);

    expect(getOptions()).toHaveLength(20);
    expect(screen.queryByText('Loading more options…')).toBeNull();
    expect(screen.getByText('No more options')).toBeTruthy();

    unmount();
    io.cleanup();
  });

  it('should select value with keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        onValueChange={onValueChange}
        options={OPTIONS}
      />
    );
    await user.click(getBox(container));
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Item 2' })
      .hasAttribute('data-highlighted')).toBe(true);
    await user.keyboard('{Enter}');

    await waitFor(() => expect(onValueChange)
      .toHaveBeenCalledWith('Item 2', { valid: true, dirty: true }));
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(getValue(container)).toBe('Item 2');
    unmount();
  });

  it('should open with the keyboard and highlight the selected option',
    async () => {
      const user = userEvent.setup();
      const { unmount, container } = render(
        <Combobox.Root defaultValue="Item 2" options={OPTIONS} />
      );
      await focus(getInput(container));
      await user.keyboard('{ArrowDown}');
      expect(getInput(container).getAttribute('aria-activedescendant'))
        .toBe(screen.getByRole('option', { name: 'Item 2' }).id);
      unmount();
    });

  it('should allow arbitrary values with searchable option', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { unmount, container } = render(
      <Combobox.Root
        placeholder="Name"
        onValueChange={onValueChange}
        allowArbitraryItems
        searchable
        onSearch={() => Promise.resolve(['Item 3'])}
        options={OPTIONS}
      />
    );
    await user.type(getInput(container), 'item 3');
    await user.click(getBox(container));
    await user.click(screen.getByRole('option', { name: 'Item 3' }));

    expect(getValue(container)).toBe('Item 3');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('Item 3', expect.anything());
    unmount();
  });

  it('should keep a single arbitrary value on blur', async () => {
    const user = userEvent.setup();
    const { unmount, container } = render(
      <Combobox.Root allowArbitraryItems options={OPTIONS} />
    );
    await user.type(getInput(container), 'Custom');
    await blur(getInput(container));
    expect(getValue(container)).toBe('Custom');
    unmount();
  });

  it('should render hidden inputs for forms', () => {
    const form = createRef<HTMLFormElement>();
    const { unmount } = render(
      <form ref={form}>
        <Combobox.Root
          multiple
          name="items"
          defaultValue={['Item 1', 'Item 3']}
          options={OPTIONS}
        />
      </form>
    );
    expect(new FormData(form.current).getAll('items'))
      .toEqual(['Item 1', 'Item 3']);
    unmount();
  });

  it('should render a custom value', () => {
    const { unmount, getByTestId } = render(
      <Combobox.Root
        defaultValue="Item 1"
        options={OPTIONS}
        renderValue={o => <strong data-testid="custom">{ String(o) }!</strong>}
      />
    );
    expect(getByTestId('custom').textContent).toBe('Item 1!');
    unmount();
  });

  it('should forward its ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    const { unmount } = render(<Combobox.Root ref={ref} size="3" />);
    expect(ref.current.getAttribute('role')).toBe('combobox');
    expect(ref.current.closest('[data-slot=combobox]').className)
      .toContain('control-3');
    unmount();
  });
});
