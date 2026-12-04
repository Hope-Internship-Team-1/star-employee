export type NotificationChannel = 'email' | 'push' | 'off';
export const NOTIFICATION_KEYS = [
  'applications',
  'interviews',
  'system',
  'courses',
  'weekly',
] as const;
export type NotificationKey = (typeof NOTIFICATION_KEYS)[number];

export type Visibility = 'public' | 'unlisted' | 'apply-only';
export const VISIBILITY_OPTIONS: Visibility[] = ['public', 'unlisted', 'apply-only'];

export const PUBLIC_FIELD_KEYS = ['photo', 'phone', 'birthDate', 'salary'] as const;
export type PublicFieldKey = (typeof PUBLIC_FIELD_KEYS)[number];

export type DateFormat = 'dmy' | 'iso';
export type Timezone = 'WIB' | 'WITA' | 'WIT';
export const TIMEZONES: Timezone[] = ['WIB', 'WITA', 'WIT'];

export interface AccountSettings {
  email: string;
  username: string;
  twoFactor: boolean;
  notifications: Record<NotificationKey, NotificationChannel>;
  visibility: Visibility;
  publicFields: Record<PublicFieldKey, boolean>;
  hideFromEmployer: boolean;
  dateFormat: DateFormat;
  timezone: Timezone;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3;
}

const STORAGE_PREFIX = 'star.account-settings';

export function defaultSettings(username = ''): AccountSettings {
  return {
    email: '',
    username,
    twoFactor: true,
    notifications: {
      applications: 'email',
      interviews: 'push',
      system: 'email',
      courses: 'email',
      weekly: 'off',
    },
    visibility: 'public',
    publicFields: { photo: true, phone: false, birthDate: false, salary: true },
    hideFromEmployer: false,
    dateFormat: 'dmy',
    timezone: 'WIB',
  };
}

function pickChannel(value: unknown, fallback: NotificationChannel): NotificationChannel {
  return value === 'email' || value === 'push' || value === 'off' ? value : fallback;
}

function pickVisibility(value: unknown, fallback: Visibility): Visibility {
  return value === 'public' || value === 'unlisted' || value === 'apply-only' ? value : fallback;
}

export function mergeSettings(base: AccountSettings, stored: unknown): AccountSettings {
  if (!stored || typeof stored !== 'object') return base;
  const value = stored as Partial<AccountSettings>;

  const notifications = { ...base.notifications };
  if (value.notifications && typeof value.notifications === 'object') {
    for (const key of NOTIFICATION_KEYS) {
      notifications[key] = pickChannel(value.notifications[key], base.notifications[key]);
    }
  }

  const publicFields = { ...base.publicFields };
  if (value.publicFields && typeof value.publicFields === 'object') {
    for (const key of PUBLIC_FIELD_KEYS) {
      const flag = value.publicFields[key];
      publicFields[key] = typeof flag === 'boolean' ? flag : base.publicFields[key];
    }
  }

  return {
    email: typeof value.email === 'string' ? value.email : base.email,
    username: typeof value.username === 'string' ? value.username : base.username,
    twoFactor: typeof value.twoFactor === 'boolean' ? value.twoFactor : base.twoFactor,
    notifications,
    visibility: pickVisibility(value.visibility, base.visibility),
    publicFields,
    hideFromEmployer:
      typeof value.hideFromEmployer === 'boolean' ? value.hideFromEmployer : base.hideFromEmployer,
    dateFormat: value.dateFormat === 'iso' ? 'iso' : base.dateFormat,
    timezone:
      value.timezone === 'WITA' || value.timezone === 'WIT' ? value.timezone : base.timezone,
  };
}

export function loadSettings(scope: string, username = ''): AccountSettings {
  const base = defaultSettings(username);
  if (!scope) return base;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}:${scope}`);
    if (!raw) return base;
    return mergeSettings(base, JSON.parse(raw));
  } catch {
    return base;
  }
}

export function saveSettings(scope: string, settings: AccountSettings): void {
  if (!scope) return;
  try {
    localStorage.setItem(`${STORAGE_PREFIX}:${scope}`, JSON.stringify(settings));
  } catch {
    // Storage can be unavailable in private mode; the screen keeps working for this session.
  }
}

export function diffCount(a: AccountSettings, b: AccountSettings): number {
  let count = 0;
  if (a.email !== b.email) count += 1;
  if (a.username !== b.username) count += 1;
  if (a.twoFactor !== b.twoFactor) count += 1;
  if (a.visibility !== b.visibility) count += 1;
  if (a.hideFromEmployer !== b.hideFromEmployer) count += 1;
  if (a.dateFormat !== b.dateFormat) count += 1;
  if (a.timezone !== b.timezone) count += 1;
  for (const key of NOTIFICATION_KEYS) {
    if (a.notifications[key] !== b.notifications[key]) count += 1;
  }
  for (const key of PUBLIC_FIELD_KEYS) {
    if (a.publicFields[key] !== b.publicFields[key]) count += 1;
  }
  return count;
}

export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0 };
  if (password.length < 8) return { score: 1 };
  if (password.length < 12) return { score: 2 };
  return { score: 3 };
}

export type UsernameStatus = 'empty' | 'invalid' | 'available';

export function usernameStatus(value: string): UsernameStatus {
  const trimmed = value.trim();
  if (!trimmed) return 'empty';
  return /^[a-z0-9_]{3,20}$/i.test(trimmed) ? 'available' : 'invalid';
}

export function isEmailValid(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function nextNotificationChannel(channel: NotificationChannel): NotificationChannel {
  return channel === 'off' ? 'email' : 'off';
}

export function usernameFromEmail(email?: string): string {
  return (
    (email ?? '')
      .split('@')[0]
      ?.replace(/[^a-z0-9_]/gi, '')
      .toLowerCase() ?? ''
  );
}
