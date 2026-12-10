export type ExcursionType = 'all-activity' | 'dining' | 'movie';

export const EXCURSION_TYPES: ExcursionType[] = [
  'all-activity',
  'dining',
  'movie',
];

export function isExcursionType(value: unknown): value is ExcursionType {
  return (
    typeof value === 'string' &&
    EXCURSION_TYPES.includes(value as ExcursionType)
  );
}
