import { afterEach, describe, expect, it, vi } from 'vitest';
import { featuredJobs, getIndustryJobs } from './industry-jobs';

const posting = {
  id: 70,
  title: 'Level Designer',
  location: { name: ' São Paulo, BLANK, Brazil, ' },
  absolute_url: 'https://job-boards.greenhouse.io/wildlifestudios/jobs/70',
};
describe('studio jobs', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('keeps only usable studio links and shows other career pages when their feeds fail', async () => {
    const feed = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          jobs: [
            null,
            posting,
            posting,
            { ...posting, id: 71, absolute_url: 'https://example.org/jobs/71' },
            { ...posting, id: 72, absolute_url: posting.absolute_url + '?id=72' },
          ],
        }),
      )
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValueOnce(new Error('timeout'));
    vi.stubGlobal('fetch', feed);
    const { jobs, unavailable } = await getIndustryJobs();
    expect(jobs).toEqual([{ title: posting.title, studio: 'Wildlife Studios', location: 'São Paulo, Brazil', href: posting.absolute_url }]);
    expect(unavailable.map((item) => item.name)).toEqual(['Epic Games', 'Riot Games']);
  });
  it('distinguishes empty, malformed and unrecognized job feeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(Response.json({ jobs: [] }))
        .mockResolvedValueOnce(Response.json({ jobs: [posting] }))
        .mockResolvedValueOnce(Response.json({})),
    );
    const { jobs, unavailable } = await getIndustryJobs();
    expect(jobs).toEqual([]);
    expect(unavailable.map((item) => item.name)).toEqual(['Epic Games', 'Riot Games']);
  });
  it('highlights one role per studio and prioritizes early career game development jobs', () => {
    const role = { title: 'Artist', studio: 'A', location: 'London', href: 'https://example.org/1' };
    const internship = { ...role, title: 'Gameplay Programmer Intern', href: 'https://example.org/2' };
    const other = { ...role, studio: 'B', href: 'https://example.org/3' };
    expect(featuredJobs([role, internship, other])).toEqual([internship, other]);
  });
});
