import { expect, test } from 'vitest';
import { decodeJobId, encodeJobId } from '../lib/jobToken';

test('round-trips a job id into a url-safe opaque token', () => {
  const token = encodeJobId('job_001', 'test-secret');

  expect(token).not.toContain('job_001');
  expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
  expect(decodeJobId(token, 'test-secret')).toBe('job_001');
});

test('rejects tampered, malformed, empty, or wrong-key tokens', () => {
  const token = encodeJobId('job_042', 'secret-a');
  const tampered = `${token.slice(0, -1)}${token.endsWith('A') ? 'B' : 'A'}`;

  expect(decodeJobId(undefined, 'secret-a')).toBeUndefined();
  expect(decodeJobId('', 'secret-a')).toBeUndefined();
  expect(decodeJobId('not-a-valid-token!', 'secret-a')).toBeUndefined();
  expect(decodeJobId('job_042', 'secret-a')).toBeUndefined();
  expect(decodeJobId(tampered, 'secret-a')).toBeUndefined();
  expect(decodeJobId(token, 'secret-b')).toBeUndefined();
});
