import { action } from 'storybook/actions';

import * as Pagination from '.';

export default { title: 'react/Pagination' };

export const Basic = () => (
  <Pagination.Root
    aria-label="Pagination"
    className="w-[802px] rounded-xl border border-border bg-card"
    total={48}
    pageSize={5}
    onPageChange={action('page')}
  >
    <Pagination.Summary>
      { ({ from, to, total }) => `${from}–${to} of ${total} paywalls` }
    </Pagination.Summary>
    <Pagination.Controls>
      <Pagination.Previous aria-label="Previous page" />
      <Pagination.Next aria-label="Next page" />
    </Pagination.Controls>
  </Pagination.Root>
);

export const WithPages = () => (
  <Pagination.Root
    aria-label="Pagination"
    className="w-[802px]"
    total={480}
    pageSize={20}
    defaultPage={6}
    onPageChange={action('page')}
  >
    <Pagination.Summary>
      { ({ page, pageCount }) => `Page ${page} of ${pageCount}` }
    </Pagination.Summary>
    <Pagination.Controls>
      <Pagination.Previous aria-label="Previous page" />
      <Pagination.Pages />
      <Pagination.Next aria-label="Next page" />
    </Pagination.Controls>
  </Pagination.Root>
);

export const Disabled = () => (
  <Pagination.Root
    aria-label="Pagination"
    className="w-[802px]"
    total={48}
    pageSize={5}
    defaultPage={2}
    disabled
  >
    <Pagination.Summary>
      { ({ from, to, total }) => `${from}–${to} of ${total}` }
    </Pagination.Summary>
    <Pagination.Controls>
      <Pagination.Previous aria-label="Previous page" />
      <Pagination.Pages />
      <Pagination.Next aria-label="Next page" />
    </Pagination.Controls>
  </Pagination.Root>
);
