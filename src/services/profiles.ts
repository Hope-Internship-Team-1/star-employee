import { apiFetch } from './client';
import { clearSession, setSession } from './session';
import type {
  HandleAvailabilityResponse,
  ProfileSettingsInput,
  ProfileSettingsResponse,
  PublicProfileResponse,
} from './types';

const HANDLE_PATTERN = /^[a-z0-9](?:[a-z0-9-_]{1,28}[a-z0-9])$/;

export function normalizeHandle(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

export function isHandleFormatValid(value: string): boolean {
  const normalized = normalizeHandle(value);
  if (!HANDLE_PATTERN.test(normalized)) return false;
  return !normalized.includes('--');
}

export function getPublicProfile(handle: string): Promise<PublicProfileResponse> {
  return apiFetch<PublicProfileResponse>(
    `/profiles/${encodeURIComponent(normalizeHandle(handle))}`,
  );
}

export function checkHandleAvailability(handle: string): Promise<HandleAvailabilityResponse> {
  const query = encodeURIComponent(normalizeHandle(handle));
  return apiFetch<HandleAvailabilityResponse>(`/users/handle-availability?handle=${query}`);
}

export async function updateProfileSettings(
  input: ProfileSettingsInput,
): Promise<ProfileSettingsResponse> {
  const body: ProfileSettingsInput = {};
  if (input.handle !== undefined) body.handle = normalizeHandle(input.handle);
  if (input.is_public !== undefined) body.is_public = input.is_public;

  const response = await apiFetch<ProfileSettingsResponse>('/users/me/profile-settings', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });

  if (response.user) {
    setSession(response.user);
  } else {
    clearSession();
  }

  return response;
}
