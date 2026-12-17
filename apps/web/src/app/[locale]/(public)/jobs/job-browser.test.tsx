import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { expect, it } from 'vitest';
import messages from '@/i18n/messages/en-US.json';
import { JobBrowser } from './job-browser';

it('searches all listings across pages and resets pagination when cleared', () => {
  const jobs = Array.from({ length: 14 }, (_, n) => ({
    studio: 'Studio ' + n,
    title: 'Animator',
    location: n === 13 ? 'São Paulo' : 'London',
    href: 'https://example.org/jobs/' + n,
  }));
  render(
    <NextIntlClientProvider locale="en-US" timeZone="UTC" messages={messages}>
      <JobBrowser jobs={jobs} />
    </NextIntlClientProvider>,
  );
  expect(screen.getAllByRole('link')).toHaveLength(12);
  fireEvent.click(screen.getByRole('button', { name: 'Show more jobs' }));
  expect(screen.getAllByRole('link')).toHaveLength(14);
  const query = screen.getByRole('searchbox');
  fireEvent.change(query, { target: { value: 'animator SAO studio' } });
  expect(screen.getByRole('link')).toHaveAttribute('href', jobs[13].href);
  fireEvent.change(query, { target: { value: 'unlisted' } });
  expect(screen.getByRole('status')).toHaveTextContent('No jobs match');
  expect(screen.queryByRole('link')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(screen.getAllByRole('link')).toHaveLength(12);
});
