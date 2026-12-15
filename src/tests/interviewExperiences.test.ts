import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createInterviewExperience,
  listCompanyInterviewExperiences,
  validateInterviewExperience,
} from '../services/interviewExperiences';
import type { InterviewExperienceInput } from '../services/interviewExperiences';

afterEach(() => {
  vi.restoreAllMocks();
});

const validInput: InterviewExperienceInput = {
  company: 'PT Telkom Indonesia',
  company_id: 'cmp_001',
  position: 'Backend Engineer Intern',
  interviewed_at: '2026-11-19',
  rating: 4,
  tags: ['structured', 'friendly'],
  text: 'Two rounds: HR call, then live coding.',
  anonymous: true,
};

describe('interviewExperiences service', () => {
  it('validates required fields and bounds', () => {
    expect(validateInterviewExperience(validInput)).toBeNull();
    expect(validateInterviewExperience({ ...validInput, company: '   ', company_id: '' })).toBe(
      'companyRequired',
    );
    expect(validateInterviewExperience({ ...validInput, position: '' })).toBe('positionRequired');
    expect(validateInterviewExperience({ ...validInput, interviewed_at: '' })).toBe('dateRequired');
    expect(validateInterviewExperience({ ...validInput, rating: 0 })).toBe('ratingInvalid');
    expect(validateInterviewExperience({ ...validInput, rating: 6 })).toBe('ratingInvalid');
    expect(validateInterviewExperience({ ...validInput, tags: [] })).toBe('tagsRequired');
    expect(validateInterviewExperience({ ...validInput, text: 'a'.repeat(5001) })).toBe(
      'textTooLong',
    );
  });

  it('posts trimmed payload with company_id to /interview-experiences and omits blank text', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'exp-1',
          ...validInput,
          created_at: '2026-12-10T02:00:00Z',
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const created = await createInterviewExperience({
      ...validInput,
      company: '  PT Telkom Indonesia  ',
      text: '   ',
    });

    expect(created.id).toBe('exp-1');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('/interview-experiences');
    expect(init?.method).toBe('POST');
    const sent = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(sent.company).toBe('PT Telkom Indonesia');
    expect(sent.company_id).toBe('cmp_001');
    expect('text' in sent).toBe(false);
  });

  it('fetches paginated interview experiences for a company', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          items: [{ id: 'exp-1', ...validInput, created_at: '2026-12-10T02:00:00Z' }],
          total: 1,
          average_rating: 4,
          page: 1,
          pageSize: 6,
          totalPages: 1,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const res = await listCompanyInterviewExperiences('cmp_001', { page: 1, pageSize: 6 });
    expect(res.total).toBe(1);
    expect(res.average_rating).toBe(4);
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      '/companies/cmp_001/interview-experiences?page=1&pageSize=6',
    );
  });
});
