import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Paperclip } from 'lucide-react';
import Swal from 'sweetalert2';
import { COMPLETENESS_GATE } from '../../components/CompletenessMeter';
import FormError from '../../components/FormError';
import { useResumeStatus } from '../../hooks/useResumeStatus';
import { format, useLocale, useLocalePath, useMessages } from '../../i18n';
import { formatSalary, postedLabel } from '../../lib/format';
import { decodeJobId } from '../../lib/jobToken';
import { resourcePath } from '../../lib/slug';
import {
  applyToJob,
  getAppliedApplication,
  peekAppliedApplication,
} from '../../services/applications';
import { ApiError } from '../../services/client';
import { getJob, peekJob } from '../../services/jobs';
import type { ProgressMessageItem } from '../../services/messages';
import { getResumeVersions } from '../../services/resume';
import type { JobDetail, ResumeVersion } from '../../services/types';
import { uploadAttachment } from '../../services/uploads';

const MAX_PORTFOLIO_BYTES = 5 * 1024 * 1024;

function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

function formatVersionOption(entry: ResumeVersion, locale: string): string {
  const date = new Date(entry.updated_at);
  const formattedDate = Number.isNaN(date.getTime())
    ? entry.updated_at
    : date.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
  return `v${entry.version} · ${entry.change} (${formattedDate})`;
}

function formatAppliedDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}

export default function ApplyPage() {
  const t = useMessages();
  const { locale } = useLocale();
  const path = useLocalePath();
  const navigate = useNavigate();
  const { jobToken } = useParams();

  const jobId = decodeJobId(jobToken);
  const cachedRecord = jobId ? peekJob(jobId) : undefined;
  const cachedApplied = jobId ? peekAppliedApplication(jobId) : undefined;
  const { status: resume, loading: resumeLoading, error: resumeError } = useResumeStatus();

  const [loaded, setLoaded] = useState<{ id: string; record: JobDetail | null } | null>(null);
  const [appliedRecord, setAppliedRecord] = useState<{
    id: string;
    item: ProgressMessageItem | null;
  } | null>(null);
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState('');
  const [message, setMessage] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const current = loaded?.id === jobId ? loaded : null;
  const record = !jobId ? null : (cachedRecord ?? (current ? current.record : undefined));
  const existingApplication =
    cachedApplied ?? (appliedRecord && appliedRecord.id === jobId ? appliedRecord.item : null);
  const isDuplicate = duplicate || Boolean(existingApplication);

  useEffect(() => {
    if (!jobId || cachedRecord) return;
    let active = true;

    getJob(jobId)
      .then((found) => {
        if (active) setLoaded({ id: jobId, record: found ?? null });
      })
      .catch(() => {
        if (active) setLoaded({ id: jobId, record: null });
      });

    return () => {
      active = false;
    };
  }, [jobId, cachedRecord]);

  useEffect(() => {
    if (resumeLoading || resume.completeness < COMPLETENESS_GATE) return;
    let active = true;

    getResumeVersions()
      .then((list) => {
        if (!active) return;
        setVersions(list);
        const firstId = list.find((item) => item.id)?.id ?? '';
        setSelectedVersionId((prev) => prev || firstId);
      })
      .catch(() => {
        // Optional field; fall back to current resume without blocking apply.
      });

    return () => {
      active = false;
    };
  }, [resumeLoading, resume.completeness]);

  useEffect(() => {
    if (!jobId || cachedApplied) return;
    let active = true;

    getAppliedApplication(jobId)
      .then((found) => {
        if (active) setAppliedRecord({ id: jobId, item: found ?? null });
      })
      .catch(() => {
        // Non-blocking; backend still enforces duplicate check on submit.
      });

    return () => {
      active = false;
    };
  }, [jobId, cachedApplied]);

  if (!resumeLoading && !resumeError && resume.completeness < COMPLETENESS_GATE) {
    return <Navigate to={path('/my-resume')} replace />;
  }

  if (resumeLoading || record === undefined) {
    return (
      <div className="es-page-enter mx-auto grid max-w-[1120px] grid-cols-1 items-start gap-card-pad-lg px-page-edge py-section-sm lg:grid-cols-12">
        <div aria-busy="true" className="flex animate-pulse flex-col gap-card-pad lg:col-span-8">
          <span role="status" className="sr-only">
            {t.state.loading}
          </span>
          <div className="h-44 rounded-card border border-outline bg-surface-raised p-card-pad" />
          <div className="h-96 rounded-card border border-outline bg-surface-raised p-card-pad" />
        </div>
        <div className="flex animate-pulse flex-col gap-card-pad lg:col-span-4">
          <div className="h-60 rounded-card bg-dark-tan" />
          <div className="h-44 rounded-card border border-outline bg-surface-raised" />
        </div>
      </div>
    );
  }

  if (record === null) {
    return (
      <div className="mx-auto max-w-[1120px] px-page-edge py-section-md">
        <div className="flex max-w-xl flex-col items-start gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad-lg">
          <h1 className="font-page text-title-md text-on-surface">{t.jobDetail.notFound}</h1>
          <Link
            to={path('/jobs')}
            className="inline-flex items-center gap-grid-2 rounded-control bg-primary px-card-pad py-grid-2 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover"
          >
            {t.companies.browseJobs}
          </Link>
        </div>
      </div>
    );
  }

  const { job, company } = record;
  const percent = Math.min(100, Math.max(0, Math.round(resume.completeness)));
  const hasSalary = job.salaryMin != null && job.salaryMax != null;
  const jobDetailHref = path(`/jobs/${resourcePath(job.title[locale], job.id)}`);
  const closed = job.status === 'closed';
  const formLocked = submitting || uploading || submitted || isDuplicate || closed;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!isPdfFile(file) || file.size > MAX_PORTFOLIO_BYTES) {
      setUploadError(t.apply.invalidFile);
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadAttachment(file);
      setAttachmentUrl(result.url);
      setAttachmentName(file.name);
    } catch {
      setUploadError(t.apply.uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  function clearAttachment() {
    setAttachmentUrl('');
    setAttachmentName('');
    setUploadError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formLocked) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await applyToJob(job.id, {
        attachment_url: attachmentUrl || undefined,
        message,
        resume_version_id: selectedVersionId || undefined,
      });
      setSubmitted(true);
      const result = await Swal.fire({
        icon: 'success',
        iconColor: '#B4532D',
        title: t.apply.submitted,
        text: format(t.apply.confirmDelivered, { company: company.name }),
        background: '#FAF7F2',
        color: '#24211D',
        confirmButtonText: t.apply.browseMoreJobs,
        confirmButtonColor: '#B4532D',
        showCancelButton: true,
        cancelButtonText: t.resume.close,
        cancelButtonColor: '#E7E3DD',
        customClass: {
          popup: 'rounded-card border border-outline font-body',
          title: 'font-title text-title-md text-on-surface',
          htmlContainer: 'font-body text-body-sm text-text-secondary',
          confirmButton: 'rounded-control font-label text-label-md',
          cancelButton: 'rounded-control font-label text-label-md !text-on-surface',
        },
      });
      if (result.isConfirmed) {
        navigate(path('/jobs'));
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.code === 'resume_incomplete') {
        navigate(path('/my-resume'), { replace: true });
        return;
      }
      if (err instanceof ApiError && (err.status === 409 || err.code === 'already_applied')) {
        setDuplicate(true);
        const result = await Swal.fire({
          icon: 'info',
          iconColor: '#B4532D',
          title: t.apply.alreadyAppliedTitle,
          text: t.apply.duplicateNotice,
          background: '#FAF7F2',
          color: '#24211D',
          confirmButtonText: t.apply.browseMoreJobs,
          confirmButtonColor: '#B4532D',
          showCancelButton: true,
          cancelButtonText: t.resume.close,
          cancelButtonColor: '#E7E3DD',
          customClass: {
            popup: 'rounded-card border border-outline font-body',
            title: 'font-title text-title-md text-on-surface',
            htmlContainer: 'font-body text-body-sm text-text-secondary',
            confirmButton: 'rounded-control font-label text-label-md',
            cancelButton: 'rounded-control font-label text-label-md !text-on-surface',
          },
        });
        if (result.isConfirmed) {
          navigate(path('/jobs'));
        }
        return;
      }
      setSubmitError(err instanceof ApiError && err.message ? err.message : t.state.error);
    } finally {
      setSubmitting(false);
    }
  }

  const submitLabel = isDuplicate
    ? t.apply.alreadySubmitted
    : submitted
      ? t.apply.submitted
      : submitting
        ? t.apply.submitting
        : t.apply.submit;

  const duplicateNoticeText = existingApplication?.applied_at
    ? format(t.apply.duplicateNoticeDated, {
        date: formatAppliedDate(existingApplication.applied_at),
      })
    : t.apply.duplicateNotice;

  return (
    <div className="es-page-enter mx-auto grid max-w-[1120px] grid-cols-1 items-start gap-card-pad-lg px-page-edge py-section-sm lg:grid-cols-12">
      <div className="flex flex-col gap-card-pad lg:col-span-8">
        <section className="flex flex-col gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad">
          <div className="flex flex-wrap items-center justify-between gap-grid-3">
            <div className="flex flex-col gap-grid-1">
              <span className="font-mono text-mono-meta text-primary">{t.apply.kicker}</span>
              <h1 className="font-page text-page-lg-mobile text-on-surface lg:text-page-md">
                {isDuplicate ? t.apply.alreadyAppliedTitle : t.apply.title}
              </h1>
            </div>
            <div className="flex items-baseline gap-grid-1">
              <span className="font-mono text-page-md tabular-nums text-on-surface">{percent}</span>
              <span className="font-mono text-mono-meta text-text-secondary">/ 100</span>
            </div>
          </div>

          <div className="flex flex-col gap-grid-2 pt-6">
            <div className="relative h-3 w-full overflow-visible rounded-control border border-outline bg-surface-subtle">
              <div
                className="h-full rounded-control bg-primary transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
              <div className="absolute bottom-[-5px] left-[70%] top-[-5px] border-l-2 border-dashed border-deep-ink">
                <span className="absolute -top-6 -translate-x-1/2 whitespace-nowrap rounded-control bg-dark-tan px-grid-2 py-0.5 font-mono text-meta-sm text-on-surface">
                  {t.apply.gateBadge}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between font-mono text-meta-sm text-text-secondary">
              <span>0%</span>
              <span className="text-primary">{t.apply.thresholdCleared}</span>
              <span>100%</span>
            </div>
          </div>
        </section>

        {isDuplicate && (
          <div
            role="status"
            className="flex flex-col justify-between gap-grid-4 rounded-card bg-dark-tan p-card-pad sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-grid-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 stroke-[1.5] text-on-surface" />
              <span className="font-body text-body-sm text-on-surface">{duplicateNoticeText}</span>
            </div>
            <Link
              to={path('/messages')}
              className="shrink-0 font-label text-label-md text-on-surface underline underline-offset-4"
            >
              {t.apply.trackStatus}
            </Link>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-grid-4 rounded-card border border-outline bg-surface-raised p-card-pad"
        >
          <div className="flex flex-col justify-between gap-grid-1 sm:flex-row sm:items-center sm:gap-grid-3">
            <h2 className="font-title text-title-sm text-on-surface">{t.apply.detailsTitle}</h2>
            <span className="font-mono text-meta-sm text-text-secondary">
              {company.name} &middot; {job.title[locale]}
            </span>
          </div>

          <div className="flex flex-col gap-grid-2">
            <label htmlFor="resume-version" className="font-label text-label-md text-on-surface">
              {t.apply.resumeVersion}
            </label>
            <select
              id="resume-version"
              value={selectedVersionId}
              onChange={(event) => setSelectedVersionId(event.target.value)}
              disabled={submitted || isDuplicate}
              className="min-h-10 rounded-control border border-outline bg-surface-raised px-grid-3 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
            >
              {versions.filter((entry) => entry.id).length > 0 ? (
                versions
                  .filter((entry) => entry.id)
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {formatVersionOption(entry, locale)}
                    </option>
                  ))
              ) : (
                <option value="">{format(t.apply.resumeCurrent, { n: percent })}</option>
              )}
            </select>
          </div>

          <div className="flex flex-col gap-grid-2">
            <label htmlFor="employer-msg" className="font-label text-label-md text-on-surface">
              {t.apply.messageLabel}
            </label>
            <textarea
              id="employer-msg"
              rows={4}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              disabled={submitted || isDuplicate}
              placeholder={t.apply.messagePlaceholder}
              className="rounded-control border border-outline bg-surface-raised p-grid-3 font-body text-body-sm text-on-surface placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-grid-2">
            <div className="flex flex-col justify-between gap-grid-3 rounded-control border border-dashed border-outline bg-surface-subtle p-grid-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-grid-3">
                <Paperclip className="h-4 w-4 shrink-0 stroke-[1.5] text-primary" />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-label text-label-md text-on-surface">
                    {attachmentName || t.apply.portfolioLabel}
                  </span>
                  <span className="font-mono text-meta-sm text-text-secondary">
                    {uploading
                      ? t.apply.uploading
                      : attachmentUrl
                        ? t.apply.uploadedHint
                        : t.apply.portfolioHint}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-grid-2">
                {attachmentUrl && !uploading && !submitted && !isDuplicate && (
                  <button
                    type="button"
                    onClick={clearAttachment}
                    className="rounded-control px-grid-3 py-grid-2 font-label text-label-md text-text-secondary transition-colors duration-hover-colour ease-hover-colour hover:text-on-surface"
                  >
                    {t.apply.removeFile}
                  </button>
                )}
                <label
                  className={[
                    'shrink-0 rounded-control border border-outline bg-surface-raised px-grid-4 py-grid-2 font-label text-label-md text-on-surface transition-colors duration-hover-colour ease-hover-colour',
                    uploading || submitted || isDuplicate
                      ? 'cursor-not-allowed opacity-60'
                      : 'cursor-pointer hover:bg-surface-subtle',
                  ].join(' ')}
                >
                  <span>
                    {uploading
                      ? t.apply.uploading
                      : attachmentUrl
                        ? t.apply.replaceFile
                        : t.apply.chooseFile}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileChange}
                    disabled={uploading || submitted || isDuplicate}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            {uploadError && (
              <span role="alert" className="font-meta text-meta-sm text-primary">
                {uploadError}
              </span>
            )}
          </div>

          {submitError && <FormError message={submitError} />}

          <div className="flex flex-col-reverse justify-between gap-grid-3 border-t border-outline pt-grid-3 sm:flex-row sm:items-center">
            <Link
              to={jobDetailHref}
              className="text-center font-label text-label-md text-text-secondary transition-colors duration-hover-colour ease-hover-colour hover:text-on-surface sm:text-left"
            >
              {t.apply.backToDetail}
            </Link>
            <button
              type="submit"
              disabled={formLocked}
              className={
                submitted || isDuplicate || closed
                  ? 'cursor-not-allowed whitespace-nowrap rounded-control border border-outline bg-surface-subtle px-section-sm py-grid-3 font-label text-label-md text-text-secondary'
                  : 'whitespace-nowrap rounded-control bg-primary px-section-sm py-grid-3 font-label text-label-md text-on-primary transition-colors duration-hover-colour ease-hover-colour hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60'
              }
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>

      <aside className="flex flex-col gap-card-pad lg:sticky lg:top-28 lg:col-span-4">
        <div className="flex flex-col gap-grid-4 rounded-card bg-dark-tan p-card-pad">
          <div className="flex items-center justify-between">
            <span className="rounded-control bg-primary px-grid-2 py-grid-1 font-mono text-meta-sm text-on-primary">
              {t.apply.applyingTo}
            </span>
            <span className="font-mono text-meta-sm text-on-surface">
              {postedLabel(job.postedAt, locale)}
            </span>
          </div>
          <div className="flex flex-col gap-grid-1">
            <h2 className="font-title text-title-sm text-on-surface">{job.title[locale]}</h2>
            <p className="font-body text-body-sm text-on-surface">
              {company.name} &middot; {job.city}
            </p>
          </div>
          <div className="flex flex-col gap-grid-2 border-t border-on-surface/15 pt-grid-3 font-mono text-meta-sm tabular-nums text-on-surface">
            <div className="flex justify-between gap-grid-3">
              <span>{t.apply.salary}</span>
              <span className="text-right">
                {hasSalary
                  ? formatSalary(job.salaryMin, job.salaryMax, locale)
                  : t.jobDetail.negotiable}
              </span>
            </div>
            <div className="flex justify-between gap-grid-3">
              <span>{t.apply.type}</span>
              <span className="text-right">
                {t.enums.employmentType[job.type]} &middot; {t.enums.site[job.site]}
              </span>
            </div>
            <div className="flex justify-between gap-grid-3">
              <span>{t.apply.language}</span>
              <span className="text-right">{t.enums.workingLanguage[job.language]}</span>
            </div>
          </div>
          <Link
            to={jobDetailHref}
            className="font-label text-label-md text-on-surface underline underline-offset-4"
          >
            {t.apply.viewFullDescription}
          </Link>
        </div>

        <div className="flex flex-col gap-grid-3 rounded-card border border-outline bg-surface-raised p-card-pad">
          <span className="font-mono text-meta-sm text-text-secondary">{t.apply.afterSubmit}</span>
          <ul className="flex flex-col gap-grid-2 font-body text-body-sm text-on-surface">
            <li className="flex items-start gap-grid-2">
              <span className="mt-0.5 font-mono text-meta-sm text-primary">01</span>
              <span>{t.apply.step1}</span>
            </li>
            <li className="flex items-start gap-grid-2">
              <span className="mt-0.5 font-mono text-meta-sm text-primary">02</span>
              <span>{t.apply.step2}</span>
            </li>
            <li className="flex items-start gap-grid-2">
              <span className="mt-0.5 font-mono text-meta-sm text-primary">03</span>
              <span>{t.apply.step3}</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
