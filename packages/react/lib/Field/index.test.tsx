import { act, render, renderHook } from '@testing-library/react';

import * as Field from '.';

describe('useField()', () => {
  it('should expose field state from Field.Root', () => {
    const { result } = renderHook(
      () => Field.useField(), { wrapper: Field.Root }
    );
    expect(
      Object.keys(result.current)
    ).toEqual(
      expect.arrayContaining(['valid', 'dirty', 'focused', 'update', 'id'])
    );
  });

  it('should set basic properties', () => {
    const { result } = renderHook(
      () => Field.useField(), { wrapper: Field.Root }
    );
    expect(result.current.dirty).toBeFalsy();
    expect(result.current.focused).toBeFalsy();
    expect(result.current.valid).toBeTruthy();
    expect(result.current.invalid).toBeFalsy();
  });

  it('should be able to update field properties from hook', () => {
    const { result } = renderHook(
      () => Field.useField(), { wrapper: Field.Root }
    );
    act(() => result.current.update({ dirty: true }));
    expect(result.current.dirty).toBeTruthy();

    act(() => result.current.update({ focused: true }));
    expect(result.current.focused).toBeTruthy();

    act(() => result.current.update({ valid: false }));
    expect(result.current.valid).toBeFalsy();
    expect(result.current.invalid).toBeFalsy();

    act(() => result.current.update({ focused: false }));
    expect(result.current.invalid).toBeTruthy();
  });

  it('should return null outside of a Field.Root', () => {
    const { result } = renderHook(() => Field.useField());
    expect(result.current).toBeNull();
  });
});

describe('<Field.Root />', () => {
  it('should render', () => {
    const { container, unmount } = render(
      <Field.Root>
        <Field.Label>Offer name</Field.Label>
        <Field.Description>Only visible inside Poool.</Field.Description>
        <Field.Message>Must be at least 3 characters.</Field.Message>
      </Field.Root>
    );
    expect(container).toMatchSnapshot();
    unmount();
  });

  it('should force the invalid state', () => {
    const { container, getByText, unmount } = render(
      <Field.Root invalid>
        <Field.Description>Hint</Field.Description>
        <Field.Message>Error</Field.Message>
      </Field.Root>
    );
    expect(container.firstElementChild.hasAttribute('data-invalid'))
      .toBe(true);
    expect(getByText('Error').getAttribute('role')).toBe('alert');
    unmount();
  });

  it('should always show a message with forceMatch', () => {
    const { getByText, unmount } = render(
      <Field.Root>
        <Field.Message forceMatch>Always</Field.Message>
      </Field.Root>
    );
    expect(getByText('Always')).toBeTruthy();
    unmount();
  });
});
