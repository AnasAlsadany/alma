export function omitWhenCardDisabled<T extends { enabled: boolean }>(
  raw: T | null | undefined,
): Omit<T, 'enabled'> | null {
  if (!raw?.enabled) {
    return null;
  }
  const { enabled: _enabled, ...rest } = raw;
  return rest as Omit<T, 'enabled'>;
}
