export type FieldType =
  'text' | 'textarea' | 'number' | 'date' | 'url' | 'select' | 'tags' | 'school' | 'upload';

export interface FieldDef {
  name: string;
  labelKey: string;
  type: FieldType;
  options?: readonly string[];
  required?: boolean;
  min?: number;
  max?: number;
}

function normalise(field: FieldDef, raw: unknown): unknown {
  if (field.type === 'number') {
    if (raw === '' || raw === null || raw === undefined) return 0;
    const value = Number(raw);
    return Number.isFinite(value) ? value : 0;
  }

  if (field.type === 'tags') {
    if (!Array.isArray(raw)) return [];
    return [...new Set(raw.map((item) => String(item).trim()).filter(Boolean))];
  }

  return raw === null || raw === undefined ? '' : String(raw).trim();
}

function same(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b);
  return a === b;
}

// Sends only the fields present in `values`; with `original`, only the ones that changed.
// Number fields normalise empty input to 0 because the backend uses 0 / "" to clear.
export function buildPayload(
  values: Record<string, unknown>,
  fields: FieldDef[],
  original?: Record<string, unknown>,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  for (const field of fields) {
    if (!Object.prototype.hasOwnProperty.call(values, field.name)) continue;

    const next = normalise(field, values[field.name]);
    if (original && same(original[field.name], next)) continue;
    payload[field.name] = next;
  }

  return payload;
}
