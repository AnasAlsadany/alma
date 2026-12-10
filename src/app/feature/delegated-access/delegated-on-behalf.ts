export function delegatedOnBehalfLine(source: unknown): string | null {
  if (!source || typeof source !== 'object') {
    return null;
  }
  const record = source as Record<string, any>;
  const nested = record['data'] && typeof record['data'] === 'object' ? record['data'] : null;
  const actedBy = firstText(record['acted_by_user_name'], nested?.acted_by_user_name);
  const actedFor = firstText(record['acted_for_user_name'], nested?.acted_for_user_name);
  const via = record['via_delegated_access'] === true || nested?.via_delegated_access === true;
  if (!via && !actedBy) {
    return null;
  }
  if (!actedBy || !actedFor) {
    return firstText(record['remarks'], nested?.remarks);
  }
  const lang = typeof localStorage === 'undefined' ? 'en' : localStorage.getItem('app_lang');
  if (lang === 'ar') {
    return `قام ${actedBy} بالحجز نيابة عن ${actedFor}`;
  }
  return `Performed by ${actedBy} on behalf of ${actedFor}`;
}

export function appendDelegatedOnBehalf(remark: string | null | undefined, source: unknown): string {
  const line = delegatedOnBehalfLine(source);
  const base = remark ?? '';
  if (!line) {
    return base;
  }
  if (!base) {
    return line;
  }
  return base.includes(line) ? base : `${base}\n${line}`;
}

function firstText(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return null;
}
