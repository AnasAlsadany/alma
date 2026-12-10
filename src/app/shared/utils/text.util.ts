/**
 * Returns up to 2 uppercase initials from a name (e.g. "John Doe" → "JD").
 * Used for avatars and fallback labels.
 */
export function getInitials(name: string | null | undefined): string {
  if (!name || typeof name !== 'string') return '';
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
