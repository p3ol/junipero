import { createRef } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';

import { blur, focus, reset } from '../../tests/utils';
import * as Field from '../Field';
import ColorField from '.';

const getArea = (element: HTMLElement) => {
  const area = element
    .querySelector<HTMLDivElement>('[data-slot=color-field-area]');
  vi.spyOn(area, 'getBoundingClientRect').mockReturnValue({
    left: 0, top: 0, width: 100, height: 100,
  } as DOMRect);

  return area;
};

describe('<ColorField />', () => {
  it('should render', () => {
    const { container, baseElement, unmount } = render(
      <ColorField defaultOpen defaultValue="#5A6BFF" placeholder="Color" />
    );
    expect(container).toMatchSnapshot();
    expect(baseElement.querySelector('[data-slot=color-field-content]'))
      .toBeTruthy();
    unmount();
  });

  it('should update values when the saturation area is dragged', () => {
    const onValueChange = vi.fn();
    const { baseElement, container, unmount } = render(
      <ColorField
        defaultOpen
        defaultValue="#ff0000"
        onValueChange={onValueChange}
      />
    );
    const area = getArea(baseElement);

    fireEvent.pointerDown(area, { button: 0, clientX: 50, clientY: 25 });
    expect(area.hasAttribute('data-dragging')).toBe(true);
    expect(onValueChange).toHaveBeenLastCalledWith(
      '#bf6060', { valid: true, dirty: true }
    );
    expect(container.querySelector('input').value).toBe('#bf6060');

    fireEvent.pointerMove(area, { clientX: 150, clientY: -10 });
    expect(onValueChange).toHaveBeenLastCalledWith(
      '#ff0000', expect.anything()
    );

    fireEvent.pointerUp(area);
    expect(area.hasAttribute('data-dragging')).toBe(false);
    fireEvent.pointerMove(area, { clientX: 0, clientY: 100 });
    expect(onValueChange).toHaveBeenCalledTimes(2);
    unmount();
  });

  it('should ignore non primary buttons on the saturation area', () => {
    const onValueChange = vi.fn();
    const { baseElement, unmount } = render(
      <ColorField defaultOpen onValueChange={onValueChange} />
    );
    fireEvent.pointerDown(getArea(baseElement), { button: 2 });
    expect(onValueChange).not.toHaveBeenCalled();
    unmount();
  });

  it('should update values with the keyboard on the saturation area',
    async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const { getByRole, unmount } = render(
        <ColorField
          defaultOpen
          defaultValue="#ff0000"
          onValueChange={onValueChange}
        />
      );
      const area = getByRole('slider', { name: 'Saturation and brightness' });
      await focus(area);
      await user.keyboard('{Shift>}{ArrowLeft}{ArrowLeft}{ArrowLeft}' +
        '{ArrowLeft}{ArrowLeft}{/Shift}');
      expect(onValueChange).toHaveBeenLastCalledWith(
        '#ff8080', expect.anything()
      );
      expect(area.getAttribute('aria-valuetext')).toBe('50%, 100%');
      await user.keyboard('{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}' +
        '{ArrowDown}{ArrowDown}{/Shift}');
      expect(onValueChange).toHaveBeenLastCalledWith(
        '#804040', expect.anything()
      );
      await user.keyboard('{ArrowUp}{ArrowRight}');
      expect(area.getAttribute('aria-valuetext')).toBe('51%, 51%');
      unmount();
    });

  it('should update values when the hue slider is moved', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, unmount } = render(
      <ColorField
        defaultOpen
        defaultValue="#ff0000"
        onValueChange={onValueChange}
      />
    );
    const hue = getByRole('slider', { name: 'Hue' });
    expect(hue.getAttribute('aria-valuenow')).toBe('0');
    await focus(hue);
    await user.keyboard('{Shift>}' + '{ArrowRight}'.repeat(12) + '{/Shift}');
    expect(hue.getAttribute('aria-valuenow')).toBe('120');
    expect(onValueChange).toHaveBeenLastCalledWith(
      '#00ff00', expect.anything()
    );
    unmount();
  });

  it('should update values when the alpha slider is moved', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, unmount } = render(
      <ColorField
        defaultOpen
        defaultValue="#ff0000"
        onValueChange={onValueChange}
      />
    );
    const alpha = getByRole('slider', { name: 'Alpha' });
    expect(alpha.getAttribute('aria-valuenow')).toBe('100');
    await focus(alpha);
    await user.keyboard('{Shift>}' + '{ArrowLeft}'.repeat(5) + '{/Shift}');
    expect(onValueChange).toHaveBeenLastCalledWith(
      'rgba(255, 0, 0, 0.5)', expect.anything()
    );
    unmount();
  });

  it('should stringify picked colors with the given format', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { getByRole, unmount } = render(
      <ColorField
        defaultOpen
        format="hsl"
        defaultValue="#804040"
        onValueChange={onValueChange}
      />
    );
    await focus(getByRole('slider', { name: 'Saturation and brightness' }));
    await user.keyboard('{ArrowUp}');
    expect(onValueChange).toHaveBeenLastCalledWith(
      'hsl(0, 33%, 38%)', expect.anything()
    );
    unmount();
  });

  it('should render extra content in the color menu', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { baseElement, container, getByText, queryByRole, unmount } = render(
      <ColorField
        defaultOpen
        defaultValue="#000000"
        onValueChange={onValueChange}
        renderMenuContent={({ value, setValue, close }) => (
          <>
            <span>Current: { value }</span>
            <button
              type="button"
              onClick={() => {
                setValue('var(--primary-color)');
                close();
              }}
            >
              Primary
            </button>
          </>
        )}
      />
    );

    const content = getByText('Current: #000000').parentElement;
    expect(content.closest('[data-slot=color-field-content]')).toBeTruthy();
    expect(
      baseElement.querySelector('[data-slot=color-field-area]')
        .compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    await user.click(getByText('Primary'));
    expect(onValueChange).toHaveBeenCalledWith(
      'var(--primary-color)', { valid: true, dirty: true }
    );
    expect(container.querySelector('input').value)
      .toBe('var(--primary-color)');
    expect(queryByRole('slider')).toBeNull();
    unmount();
  });

  it('should allow to pick presets', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const {
      container,
      getByText,
      getByLabelText,
      findByRole,
      queryByRole,
      unmount,
    } = render(
      <ColorField
        defaultOpen
        onValueChange={onValueChange}
        presets={[
          { value: '#6C5CE7', title: 'Purple' },
          { value: 'var(--brand)', color: '#E17055', title: 'Brand color' },
        ]}
      />
    );

    expect(getByText('Presets')).toBeTruthy();
    expect(document.querySelectorAll('[data-slot=color-field-preset]'))
      .toHaveLength(2);
    expect(getByLabelText('Brand color').style.backgroundColor)
      .toBe('rgb(225, 112, 85)');

    await user.hover(getByLabelText('Brand color'));
    expect((await findByRole('tooltip')).textContent).toBe('Brand color');

    await user.click(getByLabelText('Brand color'));
    expect(onValueChange).toHaveBeenCalledWith(
      'var(--brand)', { valid: true, dirty: true }
    );
    expect(container.querySelector('input').value).toBe('Brand color');
    expect(
      container.querySelector<HTMLElement>('[data-slot=color-field-swatch]')
        .style.getPropertyValue('--swatch-color')
    ).toBe('#E17055');
    expect(queryByRole('slider')).toBeNull();
    unmount();
  });

  it('should allow to group presets', () => {
    const { container, getByText, getByLabelText, unmount } = render(
      <ColorField
        defaultOpen
        defaultValue="var(--palette--red)"
        presetsLabel="Others"
        presets={[
          { label: 'Styles', presets: [
            { value: 'var(--skin--text)', color: '#000', title: 'Text' },
          ] },
          { label: 'Palette', presets: [
            { value: 'var(--palette--red)', color: '#F00', title: 'Red' },
            { value: 'var(--palette--blue)', color: '#00F', title: 'Blue' },
          ] },
          { value: '#FFFFFF', title: 'White' },
          { label: 'Empty', presets: [] },
        ]}
      />
    );

    const groups = document
      .querySelectorAll('[data-slot=color-field-presets]');
    expect(groups).toHaveLength(3);
    expect(Array.from(groups).map(g => g
      .querySelector('[data-slot=color-field-presets-label]').textContent
    )).toEqual(['Styles', 'Palette', 'Others']);
    expect(groups[1].querySelectorAll('[data-slot=color-field-preset]'))
      .toHaveLength(2);
    expect(getByText('Palette')).toBeTruthy();
    expect(getByLabelText('Red').getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('input').value).toBe('Red');
    expect(
      container.querySelector<HTMLInputElement>('input[type=hidden]').value
    ).toBe('var(--palette--red)');
    unmount();
  });

  it('should display the raw value of a preset while editing it', () => {
    const onValueChange = vi.fn();
    const { container, unmount } = render(
      <ColorField
        defaultValue="var(--brand)"
        onValueChange={onValueChange}
        presets={[
          { value: 'var(--brand)', color: '#E17055', title: 'Brand color' },
        ]}
      />
    );

    const input = container.querySelector('input');
    expect(input.value).toBe('Brand color');

    fireEvent.focus(input);
    expect(input.value).toBe('var(--brand)');

    fireEvent.change(input, { target: { value: '#000000' } });
    expect(onValueChange).toHaveBeenLastCalledWith(
      '#000000', { valid: true, dirty: true }
    );

    fireEvent.blur(input);
    expect(input.value).toBe('#000000');
    unmount();
  });

  it('should allow to customize the presets label', () => {
    const { getByText, getByLabelText, unmount } = render(
      <ColorField
        defaultOpen
        defaultValue="#6C5CE7"
        presets={[{ value: '#6C5CE7', title: 'Purple' }]}
        presetsLabel="Palette"
      />
    );
    expect(getByText('Palette')).toBeTruthy();
    expect(getByLabelText('Purple').getAttribute('aria-pressed'))
      .toBe('true');
    unmount();
  });

  it('should sync the picker with a typed value', async () => {
    const user = userEvent.setup();
    const { container, getByLabelText, getByRole, unmount } = render(
      <ColorField />
    );
    const input = container.querySelector('input');
    await user.type(input, '#00ff00');
    expect(
      container.querySelector<HTMLElement>('[data-slot=color-field-swatch]')
        .style.getPropertyValue('--swatch-color')
    ).toBe('#00ff00');
    await user.click(getByLabelText('Toggle color picker'));
    expect(getByRole('slider', { name: 'Hue' }).getAttribute('aria-valuenow'))
      .toBe('120');
    unmount();
  });

  it('should open and close with the toggle button', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container, getByLabelText, queryByRole, unmount } = render(
      <ColorField onOpenChange={onOpenChange} />
    );
    const toggle = getByLabelText('Toggle color picker');
    expect(queryByRole('slider')).toBeNull();
    await user.click(toggle);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(container.firstElementChild.getAttribute('data-state'))
      .toBe('open');
    expect(document.activeElement.getAttribute('data-slot'))
      .toBe('color-field-area');
    await user.keyboard('{Escape}');
    expect(queryByRole('slider')).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(document.activeElement).toBe(toggle);
    await user.click(toggle);
    await user.click(toggle);
    expect(queryByRole('slider')).toBeNull();
    unmount();
  });

  it('should toggle when clicking the swatch', async () => {
    const user = userEvent.setup();
    const { container, queryByRole, unmount } = render(<ColorField />);
    const swatch = container
      .querySelector<HTMLElement>('[data-slot=color-field-swatch]');
    await user.click(swatch);
    expect(queryByRole('slider', { name: 'Hue' })).toBeTruthy();
    await user.click(swatch);
    expect(queryByRole('slider', { name: 'Hue' })).toBeNull();
    unmount();
  });

  it('should open on focus with openOnFocus', async () => {
    const user = userEvent.setup();
    const { container, queryByRole, unmount } = render(
      <ColorField openOnFocus />
    );
    const input = container.querySelector('input');
    await user.click(input);
    expect(queryByRole('slider', { name: 'Hue' })).toBeTruthy();
    expect(document.activeElement).toBe(input);
    await user.type(input, '#fff');
    expect(input.value).toBe('#fff');
    expect(queryByRole('slider', { name: 'Hue' })).toBeTruthy();
    unmount();
  });

  it('should not open when disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, getByLabelText, queryByRole, unmount } = render(
      <ColorField disabled onValueChange={onValueChange} />
    );
    expect(container.querySelector('input').disabled).toBe(true);
    expect(container.firstElementChild.hasAttribute('data-disabled'))
      .toBe(true);
    expect(getByLabelText('Toggle color picker').hasAttribute('disabled'))
      .toBe(true);
    await user.click(
      container.querySelector<HTMLElement>('[data-slot=color-field-swatch]')
    );
    expect(queryByRole('slider')).toBeNull();
    expect(onValueChange).not.toHaveBeenCalled();
    unmount();
  });

  it('should be controllable', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container, rerender, unmount } = render(
      <ColorField value="#ff0000" onValueChange={onValueChange} />
    );
    const input = container.querySelector('input');
    await user.type(input, '0');
    expect(onValueChange).toHaveBeenCalledWith('#ff00000', expect.anything());
    expect(input.value).toBe('#ff0000');
    rerender(<ColorField value="#00ff00" onValueChange={onValueChange} />);
    expect(input.value).toBe('#00ff00');
    unmount();
  });

  it('should allow to control the open state', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { getByLabelText, queryByRole, rerender, unmount } = render(
      <ColorField open={false} onOpenChange={onOpenChange} />
    );
    await user.click(getByLabelText('Toggle color picker'));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(queryByRole('slider')).toBeNull();
    rerender(<ColorField open onOpenChange={onOpenChange} />);
    expect(queryByRole('slider', { name: 'Hue' })).toBeTruthy();
    unmount();
  });

  it('should allow to be used inside a Field', async () => {
    const user = userEvent.setup();
    const { container, getByText, queryByText, unmount } = render(
      <Field.Root>
        <Field.Label>Eye color</Field.Label>
        <ColorField placeholder="Pick a color" onValidate={() => false} />
        <Field.Description>Take a closer look</Field.Description>
        <Field.Message>Invalid color</Field.Message>
      </Field.Root>
    );
    const input = container.querySelector('input');
    expect(getByText('Eye color').getAttribute('for')).toBe(input.id);
    expect(input.getAttribute('aria-describedby'))
      .toContain(getByText('Take a closer look').id);

    await user.type(input, 'red');
    expect(queryByText('Invalid color')).toBeNull();
    await blur(input);
    expect(getByText('Invalid color')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(
      container.querySelector('[data-slot=color-field]')
        .hasAttribute('data-invalid')
    ).toBe(true);
    unmount();
  });

  it('should reset with its parent form', async () => {
    const user = userEvent.setup();
    const form = createRef<HTMLFormElement>();
    const { container, unmount } = render(
      <form ref={form}>
        <ColorField name="color" defaultValue="#ff0000" />
      </form>
    );
    const input = container.querySelector('input');
    const hidden = container
      .querySelector<HTMLInputElement>('input[name=color]');
    await user.clear(input);
    await user.type(input, '#00ff00');
    expect(hidden.value).toBe('#00ff00');
    await reset(form.current);
    expect(input.value).toBe('#ff0000');
    expect(hidden.value).toBe('#ff0000');
    expect(input.hasAttribute('data-dirty')).toBe(false);
    unmount();
  });

  it('should show a checkerboard swatch when empty', () => {
    const { container, unmount } = render(<ColorField />);
    const swatch = container
      .querySelector<HTMLElement>('[data-slot=color-field-swatch]');
    expect(swatch.style.getPropertyValue('--swatch-color'))
      .toBe('transparent');
    expect(swatch.className).toContain('inset-ring');
    unmount();
  });
});
