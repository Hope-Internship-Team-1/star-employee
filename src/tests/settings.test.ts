import { describe, expect, test } from 'vitest';
import {
  defaultSettings,
  diffCount,
  isEmailValid,
  mergeSettings,
  nextNotificationChannel,
  passwordStrength,
  usernameFromEmail,
  usernameStatus,
} from '../services/settings';

describe('defaultSettings', () => {
  test('seeds the username and a public profile', () => {
    const settings = defaultSettings('dhafin');

    expect(settings.username).toBe('dhafin');
    expect(settings.visibility).toBe('public');
    expect(settings.notifications.interviews).toBe('push');
    expect(settings.notifications.weekly).toBe('off');
  });
});

describe('mergeSettings', () => {
  test('keeps valid stored values', () => {
    const merged = mergeSettings(defaultSettings('a'), {
      username: 'budi',
      visibility: 'apply-only',
      notifications: { weekly: 'email' },
      publicFields: { phone: true },
    });

    expect(merged.username).toBe('budi');
    expect(merged.visibility).toBe('apply-only');
    expect(merged.notifications.weekly).toBe('email');
    expect(merged.notifications.interviews).toBe('push');
    expect(merged.publicFields.phone).toBe(true);
    expect(merged.publicFields.photo).toBe(true);
  });

  test('ignores garbage stored values instead of trusting them', () => {
    const merged = mergeSettings(defaultSettings(), {
      visibility: 'secret',
      notifications: { weekly: 'carrier-pigeon' },
      publicFields: { phone: 'yes' },
      dateFormat: 'yolo',
      timezone: 'UTC',
    });

    expect(merged.visibility).toBe('public');
    expect(merged.notifications.weekly).toBe('off');
    expect(merged.publicFields.phone).toBe(false);
    expect(merged.dateFormat).toBe('dmy');
    expect(merged.timezone).toBe('WIB');
  });

  test('returns the base for non-object input', () => {
    const base = defaultSettings();
    expect(mergeSettings(base, null)).toBe(base);
    expect(mergeSettings(base, 'nope')).toBe(base);
  });
});

describe('diffCount', () => {
  test('counts changed toggles, choices and nested rows', () => {
    const base = defaultSettings('dhafin');
    const next = {
      ...base,
      username: 'dhafin2',
      twoFactor: false,
      notifications: { ...base.notifications, weekly: 'email' as const },
      publicFields: { ...base.publicFields, phone: true },
    };

    expect(diffCount(base, base)).toBe(0);
    expect(diffCount(base, next)).toBe(4);
  });
});

describe('passwordStrength', () => {
  test('scores by length into three segments', () => {
    expect(passwordStrength('')).toEqual({ score: 0 });
    expect(passwordStrength('short')).toEqual({ score: 1 });
    expect(passwordStrength('longenough')).toEqual({ score: 2 });
    expect(passwordStrength('a'.repeat(12))).toEqual({ score: 3 });
  });
});

describe('usernameStatus', () => {
  test('marks empty, invalid and available values', () => {
    expect(usernameStatus('')).toBe('empty');
    expect(usernameStatus('ab')).toBe('invalid');
    expect(usernameStatus('has space')).toBe('invalid');
    expect(usernameStatus('dhafin_r')).toBe('available');
  });
});

describe('isEmailValid', () => {
  test('accepts a normal address and rejects a bare handle', () => {
    expect(isEmailValid('a@b.co')).toBe(true);
    expect(isEmailValid('not-an-email')).toBe(false);
  });
});

describe('nextNotificationChannel', () => {
  test('flips between off and email', () => {
    expect(nextNotificationChannel('off')).toBe('email');
    expect(nextNotificationChannel('email')).toBe('off');
    expect(nextNotificationChannel('push')).toBe('off');
  });
});

describe('usernameFromEmail', () => {
  test('derives a handle and strips unsupported characters', () => {
    expect(usernameFromEmail('dhafin.ramadhan@itb.ac.id')).toBe('dhafinramadhan');
    expect(usernameFromEmail(undefined)).toBe('');
  });
});
