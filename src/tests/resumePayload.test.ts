import { describe, expect, test } from 'vitest';
import { buildPayload } from '../lib/resumePayload';
import type { FieldDef } from '../lib/resumePayload';

const fields: FieldDef[] = [
  { name: 'school', labelKey: 'school', type: 'text' },
  { name: 'gpa', labelKey: 'gpa', type: 'number' },
  { name: 'end_date', labelKey: 'endDate', type: 'date' },
  { name: 'positions', labelKey: 'positions', type: 'tags' },
];

describe('buildPayload', () => {
  test('sends only changed fields when given the original entry', () => {
    const original = {
      school: 'Universitas Indonesia',
      gpa: 3.5,
      end_date: '2022-01-01',
      positions: ['Dev'],
    };
    const values = { ...original, gpa: '3.5', school: 'Universitas Indonesia' };

    expect(buildPayload(values, fields, original)).toEqual({});
  });

  test('includes only fields present in the form values', () => {
    expect(buildPayload({ gpa: 3 }, fields)).toEqual({ gpa: 3 });
  });

  test('normalises an empty number to 0 so the backend clears it', () => {
    expect(buildPayload({ gpa: '' }, fields)).toEqual({ gpa: 0 });
    expect(buildPayload({ gpa: null }, fields)).toEqual({ gpa: 0 });
  });

  test('keeps an empty end date to mean still working there', () => {
    expect(buildPayload({ end_date: '' }, fields)).toEqual({ end_date: '' });
  });

  test('trims and de-duplicates tags', () => {
    expect(buildPayload({ positions: [' Dev ', 'Dev', '', 'QA'] }, fields)).toEqual({
      positions: ['Dev', 'QA'],
    });
  });

  test('trims text values', () => {
    expect(buildPayload({ school: '  UI  ' }, fields)).toEqual({ school: 'UI' });
  });
});
