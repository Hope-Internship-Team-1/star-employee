export function initialsOf(name?: string, email?: string): string {
  const source = (name || email || '').trim();
  if (!source) return 'ES';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}
