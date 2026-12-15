import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as Popover from '.';

describe('<Popover />', () => {
  it('should open and close its content', async () => {
    const user = userEvent.setup();
    const { getByText, queryByText, unmount, baseElement } = render(
      <Popover.Root>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Content>
          Content
          <Popover.Close>Close</Popover.Close>
        </Popover.Content>
      </Popover.Root>
    );
    expect(queryByText('Content')).toBeNull();
    await user.click(getByText('Open'));
    expect(getByText('Content')).toBeTruthy();
    expect(baseElement).toMatchSnapshot();
    await user.click(getByText('Close'));
    expect(queryByText('Content')).toBeNull();
    unmount();
  });
});
