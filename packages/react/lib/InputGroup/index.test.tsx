import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as TextField from '../TextField';
import Button from '../Button';
import * as InputGroup from '.';

describe('<InputGroup.Root />', () => {
  it('should render a textfield prefix', () => {
    const { container, unmount } = render(
      <InputGroup.Root>
        <InputGroup.Addon>€</InputGroup.Addon>
        <TextField.Root />
      </InputGroup.Root>
    );

    expect(container).toMatchSnapshot();
    const [addon, field] = Array.from(container.firstElementChild.children);
    expect(addon.getAttribute('data-slot')).toBe('input-group-addon');
    expect(field.getAttribute('data-slot')).toBe('text-field');
    unmount();
  });

  it('should render a textfield suffix', () => {
    const { container, unmount } = render(
      <InputGroup.Root>
        <TextField.Root />
        <InputGroup.Addon>€</InputGroup.Addon>
      </InputGroup.Root>
    );

    const [field, addon] = Array.from(container.firstElementChild.children);
    expect(field.getAttribute('data-slot')).toBe('text-field');
    expect(addon.textContent).toBe('€');
    unmount();
  });

  it('should render textfields with a center addon', () => {
    const { container, unmount } = render(
      <InputGroup.Root>
        <TextField.Root />
        <InputGroup.Addon>@</InputGroup.Addon>
        <TextField.Root />
      </InputGroup.Root>
    );

    expect(container.querySelectorAll('input').length).toBe(2);
    expect(container.firstElementChild.children[1].textContent).toBe('@');
    unmount();
  });

  it('should render a textfield with a prefix & a button suffix', () => {
    const { container, getByText, unmount } = render(
      <InputGroup.Root>
        <InputGroup.Addon>€</InputGroup.Addon>
        <TextField.Root />
        <Button>Update</Button>
      </InputGroup.Root>
    );

    expect(container.firstElementChild.lastElementChild)
      .toBe(getByText('Update'));
    unmount();
  });

  it('should render a select field prefix', () => {
    const { container, unmount } = render(
      <InputGroup.Root>
        <InputGroup.Addon>€</InputGroup.Addon>
        <select><option>Monthly</option></select>
      </InputGroup.Root>
    );

    expect(container.firstElementChild.lastElementChild.tagName)
      .toBe('SELECT');
    unmount();
  });

  it('should render a select field suffix', () => {
    const { container, unmount } = render(
      <InputGroup.Root>
        <TextField.Root />
        <select><option>EUR</option></select>
      </InputGroup.Root>
    );

    expect(container.firstElementChild.lastElementChild.tagName)
      .toBe('SELECT');
    unmount();
  });

  it('should keep children usable', async () => {
    const user = userEvent.setup();
    const { container, unmount } = render(
      <InputGroup.Root>
        <InputGroup.Addon>https://</InputGroup.Addon>
        <TextField.Root />
      </InputGroup.Root>
    );

    const input = container.querySelector('input');
    await user.type(input, 'lemonde.fr');
    expect(input.value).toBe('lemonde.fr');
    unmount();
  });

  it('should apply the control size to the whole group', () => {
    const { container, unmount } = render(
      <InputGroup.Root size="3">
        <TextField.Root />
      </InputGroup.Root>
    );

    expect(container.firstElementChild.className).toContain('control-3');
    expect(container.firstElementChild.getAttribute('role')).toBe('group');
    unmount();
  });

  it('should render as its child with asChild', () => {
    const { container, unmount } = render(
      <InputGroup.Root asChild>
        <fieldset>
          <InputGroup.Addon asChild>
            <label htmlFor="amount">€</label>
          </InputGroup.Addon>
          <TextField.Root id="amount" />
        </fieldset>
      </InputGroup.Root>
    );

    const root = container.firstElementChild;
    expect(root.tagName).toBe('FIELDSET');
    expect(root.getAttribute('data-slot')).toBe('input-group');
    expect(root.firstElementChild.tagName).toBe('LABEL');
    expect(root.firstElementChild.getAttribute('data-slot'))
      .toBe('input-group-addon');
    unmount();
  });
});

describe('<InputGroup.Addon />', () => {
  it('should render', () => {
    const { container, unmount } = render(
      <InputGroup.Addon>€</InputGroup.Addon>
    );

    expect(container).toMatchSnapshot();
    unmount();
  });
});
