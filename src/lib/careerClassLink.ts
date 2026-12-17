import type { Session } from '../services/session';

export function careerClassTarget(session: Session, slug: string): string | null {
  if (session === undefined) return null;
  if (session === null) return '/login';
  return `/career-classes/${slug}`;
}
