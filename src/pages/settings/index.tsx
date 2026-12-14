import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CameraIcon, CheckIcon, StarIcon } from '../../components/Icon';
import Switch from '../../components/Switch';
import { useSession } from '../../hooks/useSession';
import { useLocale, useLocalePath, useMessages } from '../../i18n';
import { initialsOf } from '../../lib/initials';
import { setPassword, updateMe } from '../../services/auth';
import { ApiError } from '../../services/client';
import {
  checkHandleAvailability,
  isHandleFormatValid,
  normalizeHandle,
  updateProfileSettings,
} from '../../services/profiles';
import {
  diffCount,
  isEmailValid,
  loadSettings,
  nextNotificationChannel,
  NOTIFICATION_KEYS,
  passwordStrength,
  PUBLIC_FIELD_KEYS,
  saveSettings,
  TIMEZONES,
  usernameFromEmail,
  VISIBILITY_OPTIONS,
} from '../../services/settings';
import type {
  AccountSettings,
  DateFormat,
  NotificationChannel,
  NotificationKey,
  PublicFieldKey,
  Timezone,
} from '../../services/settings';
import { refreshSession } from '../../services/session';
import type { HandleUnavailableReason, User } from '../../services/types';
import PhotoUploadModal from './PhotoUploadModal';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';
type HandleCheckState = 'empty' | 'checking' | 'available' | HandleUnavailableReason;

function SectionCard({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-grid-2 sm:grid-cols-[28px_1fr] sm:gap-grid-3">
      <span className="pt-card-pad font-mono text-mono-figure tabular-nums text-text-secondary">
        {number}
      </span>
      <section className="flex flex-col gap-card-pad rounded-card-lg border border-outline bg-surface-raised p-card-pad-lg">
        <div className="flex items-center gap-grid-2 border-b border-outline pb-grid-3">
          <StarIcon size={14} className="shrink-0 text-primary" />
          <h2 className="font-title text-title-md text-on-surface">{title}</h2>
        </div>
        {children}
      </section>
    </div>
  );
}

export default function SettingsPage() {
  const session = useSession();

  if (!session) return null;

  return <SettingsScreen key={session.email ?? ''} session={session} />;
}

function SettingsScreen({ session }: { session: User }) {
  const t = useMessages();
  const path = useLocalePath();
  const { locale, setLocale } = useLocale();

  const scope = session.email ?? '';
  const fullName = session.name ?? '';
  const initialHandle = normalizeHandle(session.handle || usernameFromEmail(session.email));
  const initialIsPublic = Boolean(session.is_public);

  const initialSettings = loadSettings(scope, initialHandle);
  if (session.email && !initialSettings.email) initialSettings.email = session.email;
  initialSettings.username = initialHandle;
  if (initialIsPublic && initialSettings.visibility === 'apply-only') {
    initialSettings.visibility = 'public';
  } else if (!initialIsPublic) {
    initialSettings.visibility = 'apply-only';
  }

  const [settings, setSettings] = useState<AccountSettings>(initialSettings);
  const [saved, setSaved] = useState<AccountSettings>(initialSettings);
  const [savedHandle, setSavedHandle] = useState(initialHandle);
  const [savedIsPublic, setSavedIsPublic] = useState(initialIsPublic);
  const [savedName, setSavedName] = useState(fullName);
  const [displayName, setDisplayName] = useState(fullName);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [remoteHandleCheck, setRemoteHandleCheck] = useState<{
    handle: string;
    result: 'available' | HandleUnavailableReason;
  } | null>(null);
  const [photoOpen, setPhotoOpen] = useState(false);

  const [otpOpen, setOtpOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpFeedback, setOtpFeedback] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const [dangerOpen, setDangerOpen] = useState(false);
  const [dangerName, setDangerName] = useState('');
  const [deleteNotice, setDeleteNotice] = useState(false);

  const dirtyCount = useMemo(
    () => diffCount(saved, settings) + (displayName !== savedName ? 1 : 0),
    [saved, settings, displayName, savedName],
  );

  function update(patch: Partial<AccountSettings>) {
    setSettings((prev) => ({ ...prev, ...patch }));
    setSaveState('idle');
  }

  function updateNotification(key: NotificationKey, channel: NotificationChannel) {
    setSettings((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, [key]: channel },
    }));
    setSaveState('idle');
  }

  function updatePublicField(key: PublicFieldKey, value: boolean) {
    setSettings((prev) => ({ ...prev, publicFields: { ...prev.publicFields, [key]: value } }));
    setSaveState('idle');
  }

  const normalizedHandle = normalizeHandle(settings.username);
  const needsRemoteCheck =
    Boolean(normalizedHandle) &&
    isHandleFormatValid(normalizedHandle) &&
    normalizedHandle !== savedHandle;

  useEffect(() => {
    if (!needsRemoteCheck) return;
    let active = true;
    const timer = window.setTimeout(() => {
      checkHandleAvailability(normalizedHandle)
        .then((res) => {
          if (!active) return;
          setRemoteHandleCheck({
            handle: normalizedHandle,
            result: res.available ? 'available' : (res.reason ?? 'taken'),
          });
        })
        .catch(() => {
          if (active) setRemoteHandleCheck({ handle: normalizedHandle, result: 'available' });
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [needsRemoteCheck, normalizedHandle]);

  const handleCheck: HandleCheckState = !normalizedHandle
    ? 'empty'
    : !isHandleFormatValid(normalizedHandle)
      ? 'invalid_format'
      : normalizedHandle === savedHandle
        ? 'available'
        : remoteHandleCheck?.handle === normalizedHandle
          ? remoteHandleCheck.result
          : 'checking';

  const handleBlocked =
    handleCheck === 'checking' ||
    handleCheck === 'taken' ||
    handleCheck === 'reserved' ||
    handleCheck === 'invalid_format' ||
    handleCheck === 'empty';

  async function handleSave() {
    if (handleBlocked) return;
    setSaveState('saving');
    try {
      const nextIsPublic = settings.visibility !== 'apply-only';
      const handleChanged = normalizedHandle !== savedHandle;
      const visibilityChanged = nextIsPublic !== savedIsPublic;

      if (handleChanged || visibilityChanged) {
        const res = await updateProfileSettings({
          ...(handleChanged ? { handle: normalizedHandle } : {}),
          ...(visibilityChanged ? { is_public: nextIsPublic } : {}),
        });
        setSavedHandle(res.handle);
        setSavedIsPublic(res.is_public);
      }

      if (scope) saveSettings(scope, { ...settings, username: normalizedHandle });
      const nextName = displayName.trim();
      if (nextName && nextName !== savedName) {
        await updateMe({ name: nextName });
        await refreshSession();
      }
      const nextSaved = { ...settings, username: normalizedHandle };
      setSettings(nextSaved);
      setSaved(nextSaved);
      setSavedName(nextName || savedName);
      setSaveState('saved');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setRemoteHandleCheck({ handle: normalizedHandle, result: 'taken' });
      }
      setSaveState('error');
    }
  }

  function handleDiscard() {
    setSettings(saved);
    setDisplayName(savedName);
    setSaveState('idle');
  }

  function handleVerifyOtp() {
    if (!isEmailValid(otpEmail) || otpCode.trim().length !== 6) {
      setOtpFeedback(t.settings.account.otpInvalid);
      return;
    }
    update({ email: otpEmail.trim() });
    setOtpCode('');
    setOtpOpen(false);
    setOtpFeedback(t.settings.account.emailUpdated);
  }

  async function handlePasswordSave() {
    if (!newPassword || newPassword !== confirmPassword) {
      setPasswordError(t.settings.security.mismatch);
      return;
    }
    setPasswordError(null);
    setPasswordSaved(false);
    try {
      await setPassword(newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSaved(true);
    } catch (error) {
      setPasswordError(error instanceof ApiError && error.status === 409 ? null : t.state.error);
      if (error instanceof ApiError && error.status === 409) setPasswordSaved(true);
    }
  }

  async function handlePhotoSaved(url: string) {
    try {
      await updateMe({ image: url });
      await refreshSession();
    } catch {
      setSaveState('error');
    }
  }

  async function handlePhotoRemove() {
    try {
      await updateMe({ image: '' });
      await refreshSession();
      setPhotoOpen(false);
    } catch {
      setSaveState('error');
    }
  }

  function handleDeleteAccount() {
    setDeleteNotice(true);
  }

  const name = session.name || session.email || '';
  const handle = normalizedHandle ? `/${locale}/${normalizedHandle}` : '';
  const handleStatusText =
    handleCheck === 'available'
      ? t.settings.account.usernameAvailable
      : handleCheck === 'checking'
        ? t.settings.account.usernameChecking
        : handleCheck === 'taken'
          ? t.settings.account.usernameTaken
          : handleCheck === 'reserved'
            ? t.settings.account.usernameReserved
            : handleCheck === 'invalid_format'
              ? t.settings.account.usernameInvalid
              : '';

  return (
    <div className="page-enter pb-section-sm">
      <section className="relative flex min-h-[200px] items-center overflow-hidden bg-primary text-on-primary">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-16 h-[360px] w-[360px] select-none"
          viewBox="0 0 200 200"
          fill="none"
        >
          <path
            d="M100 10L123.5 72.5L190 76.5L138 118.5L155 184L100 146.5L45 184L62 118.5L10 76.5L76.5 72.5L100 10Z"
            stroke="rgba(250,247,242,0.22)"
            strokeWidth="2"
          />
        </svg>

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-card-pad px-6 py-section-sm sm:flex-row sm:items-center lg:px-8">
          <div className="flex min-w-0 items-center gap-card-pad-lg">
            <div className="relative shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-dark-tan bg-surface">
                {session.image ? (
                  <img
                    src={session.image}
                    alt={name}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <span className="font-display text-page-lg text-primary">
                    {initialsOf(session.name, session.email)}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPhotoOpen(true)}
                aria-label={t.settings.photo.title}
                className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-surface bg-deep-ink text-on-deep-ink transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
              >
                <CameraIcon size={16} />
              </button>
            </div>

            <div className="flex min-w-0 flex-col gap-grid-1">
              <h1 className="text-balance font-display text-page-lg-mobile text-on-primary lg:text-page-lg">
                {name || t.resume.pageTitle}
              </h1>
              <p className="truncate font-mono text-mono-figure tabular-nums text-on-primary">
                {handle || session.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-grid-3">
            {savedHandle && (
              <Link
                to={path(`/u/${savedHandle}`)}
                className="rounded-control border border-on-primary/40 px-grid-3 py-grid-1 font-label text-body-sm text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-on-primary/10"
              >
                {t.settings.account.viewProfile}
              </Link>
            )}
            <span className="font-mono text-mono-figure text-on-primary">
              {t.settings.heroLabel}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-card-pad px-6 py-section-sm lg:px-8">
        {saveState === 'error' && (
          <div className="flex flex-wrap items-center justify-between gap-grid-4 rounded-card border border-primary bg-primary/10 p-card-pad">
            <div className="flex items-center gap-grid-3">
              <StarIcon size={16} className="shrink-0 text-primary-hover" />
              <span className="font-body text-body-md text-primary-hover">
                {t.settings.networkError}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSaveState('idle')}
              className="rounded-control bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary"
            >
              {t.settings.retry}
            </button>
          </div>
        )}

        {saveState === 'saved' && (
          <div className="flex items-center justify-between gap-grid-4 rounded-card bg-dark-tan p-card-pad">
            <div className="flex items-center gap-grid-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                <StarIcon size={16} />
              </span>
              <span className="font-label text-body-md text-on-surface">
                {t.settings.saveSuccess}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSaveState('idle')}
              className="font-mono text-mono-meta text-on-surface underline underline-offset-4"
            >
              {t.settings.dismiss}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-card-pad-lg lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-card-pad">
            <SectionCard number="01" title={t.settings.sections.account}>
              <div className="flex flex-col gap-grid-2">
                <span className="font-label text-label-md text-on-surface">
                  {t.settings.account.emailLabel}
                </span>
                <div className="flex flex-wrap items-center justify-between gap-grid-3 rounded-control border border-outline bg-surface-subtle px-grid-4 py-grid-2">
                  <div className="flex min-w-0 items-center gap-grid-3">
                    <span className="truncate font-mono text-mono-figure text-on-surface">
                      {settings.email || session.email || ''}
                    </span>
                    <span className="shrink-0 rounded-control bg-primary/10 px-grid-2 py-grid-1 font-mono text-meta-sm text-primary-hover">
                      {t.settings.account.verified}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOtpOpen((open) => !open)}
                    className="rounded-control border border-outline bg-surface-raised px-grid-3 py-grid-1 font-label text-body-sm text-on-surface transition-colors duration-hover-colour ease-hover-colour hover:bg-surface-subtle"
                  >
                    {t.settings.account.changeEmail}
                  </button>
                </div>
              </div>

              {otpOpen && (
                <div className="flex flex-col gap-grid-3 rounded-control border border-primary/30 bg-primary/5 p-card-pad">
                  <div className="flex items-center justify-between gap-grid-2">
                    <span className="font-label text-label-md text-on-surface">
                      {t.settings.account.otpTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpOpen(false)}
                      className="font-mono text-meta-sm text-text-secondary hover:text-on-surface"
                    >
                      {t.settings.account.cancel}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-grid-3 sm:grid-cols-2">
                    <input
                      type="email"
                      value={otpEmail}
                      onChange={(event) => setOtpEmail(event.target.value)}
                      placeholder={t.settings.account.emailPlaceholder}
                      className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-3 font-mono text-mono-meta text-on-surface focus:border-primary"
                    />
                    <div className="flex items-center gap-grid-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, ''))}
                        placeholder={t.settings.account.codePlaceholder}
                        className="min-h-11 w-full rounded-control border border-outline bg-surface-raised px-grid-3 font-mono text-mono-figure tabular-nums text-on-surface focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        className="min-h-11 shrink-0 rounded-control bg-primary px-grid-4 font-label text-body-sm text-on-primary hover:bg-primary-hover"
                      >
                        {t.settings.account.verify}
                      </button>
                    </div>
                  </div>
                  {otpFeedback && (
                    <p className="font-mono text-meta-sm text-primary-hover">{otpFeedback}</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-grid-4 sm:grid-cols-2">
                <div className="flex flex-col gap-grid-2">
                  <label
                    htmlFor="settings-display-name"
                    className="font-label text-label-md text-on-surface"
                  >
                    {t.settings.account.displayNameLabel}
                  </label>
                  <input
                    id="settings-display-name"
                    type="text"
                    value={displayName}
                    onChange={(event) => {
                      setDisplayName(event.target.value);
                      setSaveState('idle');
                    }}
                    className="min-h-12 rounded-control border border-outline bg-surface-raised px-grid-4 font-body text-body-md text-on-surface focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-grid-2">
                  <div className="flex items-center justify-between gap-grid-2">
                    <label
                      htmlFor="settings-username"
                      className="font-label text-label-md text-on-surface"
                    >
                      {t.settings.account.usernameLabel}
                    </label>
                    <span className="font-mono text-meta-sm text-primary-hover">
                      {handleStatusText}
                    </span>
                  </div>
                  <div className="flex min-h-12 items-center overflow-hidden rounded-control border border-outline bg-surface-raised focus-within:border-primary">
                    <span className="flex h-full items-center border-r border-outline bg-surface-subtle px-grid-3 font-mono text-mono-meta text-text-secondary">
                      /{locale}/u/
                    </span>
                    <input
                      id="settings-username"
                      type="text"
                      value={settings.username}
                      onChange={(event) =>
                        update({ username: normalizeHandle(event.target.value) })
                      }
                      className="w-full border-0 bg-transparent px-grid-3 font-mono text-mono-figure text-on-surface focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            <SectionCard number="02" title={t.settings.sections.security}>
              <div className="flex flex-col gap-grid-3">
                <span className="font-label text-label-md text-on-surface">
                  {t.settings.security.changePassword}
                </span>
                <div className="grid grid-cols-1 gap-grid-3 sm:grid-cols-3">
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder={t.settings.security.currentPlaceholder}
                    className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-3 font-body text-body-sm text-on-surface focus:border-primary"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setPasswordSaved(false);
                    }}
                    placeholder={t.settings.security.newPlaceholder}
                    className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-3 font-body text-body-sm text-on-surface focus:border-primary"
                  />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setPasswordSaved(false);
                    }}
                    placeholder={t.settings.security.confirmPlaceholder}
                    className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-3 font-body text-body-sm text-on-surface focus:border-primary"
                  />
                </div>

                <PasswordMeter password={newPassword} />

                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="flex items-center gap-grid-2 font-body text-body-sm text-primary-hover">
                    <StarIcon size={14} />
                    {t.settings.security.mismatch}
                  </p>
                )}

                {passwordError && (
                  <p role="alert" className="font-body text-body-sm text-primary-hover">
                    {passwordError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-grid-3">
                  {passwordSaved && (
                    <span className="flex items-center gap-grid-2 font-mono text-meta-sm text-primary-hover">
                      <CheckIcon size={14} />
                      {t.settings.saveSuccess}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handlePasswordSave}
                    disabled={!newPassword}
                    className="rounded-control bg-primary px-grid-4 py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t.settings.save}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-grid-4 border-t border-outline pt-grid-3">
                <div className="flex flex-col gap-grid-1">
                  <span className="font-label text-label-md text-on-surface">
                    {t.settings.security.twoFactor}
                  </span>
                  <span className="font-body text-body-sm text-text-secondary">
                    {t.settings.security.twoFactorHint}
                  </span>
                </div>
                <Switch
                  checked={settings.twoFactor}
                  onChange={(next) => update({ twoFactor: next })}
                  label={t.settings.security.twoFactor}
                />
              </div>

              <div className="flex flex-col gap-grid-3 border-t border-outline pt-grid-3">
                <span className="font-label text-label-md text-on-surface">
                  {t.settings.security.sessions}
                </span>
                <div className="rounded-control border border-outline bg-surface-subtle/50 px-grid-4 py-grid-3">
                  <span className="font-mono text-meta-sm text-text-secondary">
                    {t.settings.security.sessionEmpty}
                  </span>
                </div>
              </div>
            </SectionCard>

            <SectionCard number="06" title={t.settings.sections.danger}>
              <div className="flex flex-col justify-between gap-grid-4 sm:flex-row sm:items-center">
                <p className="text-balance font-body text-body-sm text-text-secondary">
                  {t.settings.danger.description}
                </p>
                <button
                  type="button"
                  onClick={() => setDangerOpen((open) => !open)}
                  className="shrink-0 rounded-control border border-outline px-grid-4 py-grid-2 font-label text-body-sm text-text-secondary transition-colors duration-hover-colour ease-hover-colour hover:border-primary hover:text-primary-hover"
                >
                  {t.settings.danger.deleteAccount}
                </button>
              </div>

              {dangerOpen && (
                <div className="flex flex-col gap-grid-3 border-t border-outline pt-card-pad">
                  <p className="font-mono text-mono-meta text-primary-hover">
                    {t.settings.danger.warning}
                  </p>
                  <div className="flex flex-col gap-grid-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={dangerName}
                      onChange={(event) => setDangerName(event.target.value)}
                      placeholder={t.settings.danger.confirmPlaceholder}
                      className="min-h-11 flex-1 rounded-control border border-outline bg-surface-raised px-grid-3 font-body text-body-sm text-on-surface focus:border-primary"
                    />
                    <button
                      type="button"
                      disabled={!fullName || dangerName.trim() !== fullName.trim()}
                      onClick={handleDeleteAccount}
                      className="min-h-11 shrink-0 rounded-control bg-primary px-card-pad font-label text-body-sm text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-text-secondary"
                    >
                      {t.settings.danger.confirm}
                    </button>
                  </div>
                  {deleteNotice && (
                    <p role="status" className="font-mono text-meta-sm text-primary-hover">
                      {t.settings.danger.unavailable}
                    </p>
                  )}
                </div>
              )}
            </SectionCard>
          </div>

          <div className="flex min-w-0 flex-col gap-card-pad">
            <SectionCard number="03" title={t.settings.sections.notifications}>
              <div className="divide-y divide-outline">
                {NOTIFICATION_KEYS.map((key) => {
                  const channel = settings.notifications[key];
                  const isOn = channel !== 'off';
                  return (
                    <div
                      key={key}
                      className="flex flex-wrap items-center justify-between gap-grid-3 py-grid-2 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="font-label text-body-sm font-medium text-on-surface">
                          {t.settings.notifications[key].title}
                        </span>
                        <span className="font-meta text-meta-sm text-text-secondary">
                          {t.settings.notifications[key].desc}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-grid-2">
                        <div className="inline-flex gap-0.5 rounded-control border border-outline bg-surface-subtle p-0.5">
                          {(['email', 'push', 'off'] as NotificationChannel[]).map((option) => (
                            <button
                              key={option}
                              type="button"
                              onClick={() => updateNotification(key, option)}
                              className={[
                                'rounded-control px-grid-2 py-0.5 font-mono text-meta-sm transition-colors duration-hover-colour ease-hover-colour',
                                channel === option
                                  ? 'bg-primary text-on-primary'
                                  : 'text-text-secondary hover:text-on-surface',
                              ].join(' ')}
                            >
                              {t.settings.notifications.channels[option]}
                            </button>
                          ))}
                        </div>
                        <Switch
                          checked={isOn}
                          onChange={() => updateNotification(key, nextNotificationChannel(channel))}
                          label={t.settings.notifications[key].title}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </SectionCard>

            <SectionCard number="04" title={t.settings.sections.privacy}>
              <div className="flex flex-col gap-grid-2">
                <span className="font-label text-label-md text-on-surface">
                  {t.settings.privacy.visibilityLabel}
                </span>
                <div className="inline-flex w-fit flex-wrap gap-grid-1 rounded-control border border-outline bg-surface-subtle p-grid-1">
                  {VISIBILITY_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => update({ visibility: option })}
                      className={[
                        'rounded-control px-grid-3 py-grid-1 font-label text-body-sm transition-colors duration-hover-colour ease-hover-colour',
                        settings.visibility === option
                          ? 'bg-primary text-on-primary'
                          : 'text-text-secondary hover:text-on-surface',
                      ].join(' ')}
                    >
                      {t.settings.privacy.visibility[option]}
                    </button>
                  ))}
                </div>
                <p className="font-body text-body-sm text-text-secondary">
                  {t.settings.privacy.visibilityExplain[settings.visibility]}
                </p>
              </div>

              <div className="flex flex-col gap-grid-2 border-t border-outline pt-grid-2">
                <span className="font-label text-label-md text-on-surface">
                  {t.settings.privacy.publicFieldsLabel}
                </span>
                <div className="grid grid-cols-1 gap-grid-2 sm:grid-cols-2">
                  {PUBLIC_FIELD_KEYS.map((key) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-grid-3 rounded-control border border-outline bg-surface-subtle/50 px-grid-3 py-grid-2"
                    >
                      <span className="font-body text-body-sm text-on-surface">
                        {t.settings.privacy.publicFields[key]}
                      </span>
                      <Switch
                        checked={settings.publicFields[key]}
                        onChange={(next) => updatePublicField(key, next)}
                        label={t.settings.privacy.publicFields[key]}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-grid-3 rounded-control border border-primary/25 bg-primary/10 p-grid-3">
                <div className="flex flex-col gap-grid-1">
                  <span className="font-label text-body-sm font-medium text-on-surface">
                    {t.settings.privacy.hideFromEmployer}
                  </span>
                  <span className="font-mono text-meta-sm text-text-secondary">
                    {t.settings.privacy.hideFromEmployerHint}
                  </span>
                </div>
                <Switch
                  checked={settings.hideFromEmployer}
                  onChange={(next) => update({ hideFromEmployer: next })}
                  label={t.settings.privacy.hideFromEmployer}
                />
              </div>
            </SectionCard>

            <SectionCard number="05" title={t.settings.sections.preferences}>
              <div className="grid grid-cols-1 items-end gap-grid-3 sm:grid-cols-3">
                <div className="flex flex-col gap-grid-2">
                  <span className="font-label text-body-sm font-medium text-on-surface">
                    {t.settings.preferences.language}
                  </span>
                  <div className="inline-flex w-fit rounded-control border border-outline bg-surface-subtle p-grid-1">
                    {(['en', 'id'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setLocale(option)}
                        className={[
                          'rounded-control px-grid-4 py-grid-2 font-mono text-mono-meta transition-colors duration-hover-colour ease-hover-colour',
                          locale === option
                            ? 'bg-primary text-on-primary'
                            : 'text-text-secondary hover:text-on-surface',
                        ].join(' ')}
                      >
                        {option.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-grid-2">
                  <label
                    htmlFor="settings-date-format"
                    className="font-label text-body-sm font-medium text-on-surface"
                  >
                    {t.settings.preferences.dateFormat}
                  </label>
                  <select
                    id="settings-date-format"
                    value={settings.dateFormat}
                    onChange={(event) => update({ dateFormat: event.target.value as DateFormat })}
                    className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-3 font-mono text-mono-meta text-on-surface focus:border-primary"
                  >
                    <option value="dmy">18 Apr 2003</option>
                    <option value="iso">2003-04-18</option>
                  </select>
                </div>

                <div className="flex flex-col gap-grid-2">
                  <label
                    htmlFor="settings-timezone"
                    className="font-label text-body-sm font-medium text-on-surface"
                  >
                    {t.settings.preferences.timezone}
                  </label>
                  <select
                    id="settings-timezone"
                    value={settings.timezone}
                    onChange={(event) => update({ timezone: event.target.value as Timezone })}
                    className="min-h-11 rounded-control border border-outline bg-surface-raised px-grid-3 font-mono text-mono-meta text-on-surface focus:border-primary"
                  >
                    {TIMEZONES.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </SectionCard>

            <div className="grid grid-cols-1 items-start gap-grid-2 sm:grid-cols-[28px_1fr] sm:gap-grid-3">
              <span className="pt-card-pad font-mono text-mono-figure text-text-secondary">—</span>
              <aside className="flex flex-col gap-grid-2 rounded-card-lg border border-outline bg-surface-subtle p-card-pad">
                <div className="flex flex-wrap items-baseline justify-between gap-grid-2 border-b border-outline pb-grid-2">
                  <h2 className="font-title text-title-sm text-on-surface">
                    {t.settings.rail.title}
                  </h2>
                  <span className="font-meta text-meta-sm text-text-secondary">
                    {t.settings.rail.description}
                  </span>
                </div>
                <ul className="grid grid-cols-1 gap-grid-2 pt-grid-1 font-meta text-meta-sm text-text-secondary sm:grid-cols-2">
                  <li className="flex items-center gap-grid-2">
                    <StarIcon size={12} className="shrink-0 text-primary" />
                    <span>
                      <strong className="font-medium text-on-surface">
                        {t.settings.rail.photo}
                      </strong>{' '}
                      → {t.settings.rail.settings}
                    </span>
                  </li>
                  <li className="flex items-center gap-grid-2">
                    <StarIcon size={12} className="shrink-0 text-primary" />
                    <Link
                      to={path('/my-resume')}
                      className="transition-colors hover:text-primary-hover"
                    >
                      <strong className="font-medium text-on-surface">
                        {t.settings.rail.contact}
                      </strong>{' '}
                      → {t.settings.rail.resumeOne}
                    </Link>
                  </li>
                  <li className="flex items-center gap-grid-2">
                    <StarIcon size={12} className="shrink-0 text-primary" />
                    <Link
                      to={path('/my-resume')}
                      className="transition-colors hover:text-primary-hover"
                    >
                      <strong className="font-medium text-on-surface">
                        {t.settings.rail.links}
                      </strong>{' '}
                      → {t.settings.rail.resumeTen}
                    </Link>
                  </li>
                  <li className="flex items-center gap-grid-2">
                    <StarIcon size={12} className="shrink-0 text-primary" />
                    <Link
                      to={path('/my-resume')}
                      className="transition-colors hover:text-primary-hover"
                    >
                      <strong className="font-medium text-on-surface">
                        {t.settings.rail.salary}
                      </strong>{' '}
                      → {t.settings.rail.jobIntention}
                    </Link>
                  </li>
                </ul>
              </aside>
            </div>
          </div>
        </div>
      </div>

      {dirtyCount > 0 && (
        <div className="fixed bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-card-pad rounded-full bg-deep-ink px-card-pad py-grid-2 text-on-deep-ink shadow-lg">
          <span className="font-mono text-mono-meta tabular-nums">
            {dirtyCount === 1
              ? t.settings.unsavedOne
              : t.settings.unsavedMany.replace('{n}', String(dirtyCount))}
          </span>
          <span className="text-deep-ink-muted">·</span>
          <button
            type="button"
            onClick={handleDiscard}
            className="font-label text-body-sm text-deep-ink-muted hover:text-on-deep-ink"
          >
            {t.settings.discard}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saveState === 'saving' || handleBlocked}
            className="rounded-full bg-primary px-grid-4 py-grid-1 font-label text-body-sm text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:opacity-50"
          >
            {saveState === 'saving' ? t.settings.saving : t.settings.save}
          </button>
        </div>
      )}

      {photoOpen && (
        <PhotoUploadModal
          name={session.name}
          email={session.email}
          currentImage={session.image}
          onClose={() => setPhotoOpen(false)}
          onSaved={handlePhotoSaved}
          onRemove={handlePhotoRemove}
        />
      )}
    </div>
  );
}

function PasswordMeter({ password }: { password: string }) {
  const t = useMessages();
  const { score } = passwordStrength(password);
  const label =
    score === 0
      ? t.settings.security.strengthIdle
      : score === 1
        ? t.settings.security.strengthWeak
        : score === 2
          ? t.settings.security.strengthFair
          : t.settings.security.strengthStrong;

  return (
    <div className="flex items-center justify-between gap-grid-4">
      <div className="grid flex-1 grid-cols-3 gap-grid-2">
        {[1, 2, 3].map((segment) => (
          <div
            key={segment}
            className={[
              'h-1.5 rounded-control',
              score >= segment ? 'bg-primary' : 'bg-surface-subtle',
            ].join(' ')}
          />
        ))}
      </div>
      <span className="font-mono text-meta-sm text-text-secondary">{label}</span>
    </div>
  );
}
