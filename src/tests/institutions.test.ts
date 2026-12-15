import { describe, expect, it } from 'vitest';
import { institutionInitials, matchesInstitution } from '../services/institutions';

describe('matchesInstitution', () => {
  const item = { id: '1', name: 'Universitas Indonesia', short_name: 'UI' };

  it('matches on name, case-insensitively', () => {
    expect(matchesInstitution(item, 'indonesia')).toBe(true);
  });

  it('matches on short name', () => {
    expect(matchesInstitution(item, 'ui')).toBe(true);
  });

  it('rejects unrelated input', () => {
    expect(matchesInstitution(item, 'gadjah')).toBe(false);
  });

  it('does not fail without a short name', () => {
    expect(matchesInstitution({ id: '2', name: 'Politeknik Negeri' }, 'xyz')).toBe(false);
  });
});

describe('institutionInitials', () => {
  it('uses a two-character short name verbatim', () => {
    expect(institutionInitials({ name: 'Universitas Indonesia', short_name: 'ui' })).toBe('UI');
  });

  it('falls back to name initials when short name is longer than two characters', () => {
    expect(institutionInitials({ name: 'Institut Teknologi Bandung', short_name: 'ITB' })).toBe(
      'IT',
    );
  });

  it('computes initials from name when short name is missing', () => {
    expect(institutionInitials({ name: 'Politeknik Negeri Jakarta' })).toBe('PN');
  });
});
