const KEY = 'alma_train_booking_session';

export function trainSessionGet<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw == null) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function trainSessionSet(key: string, value: unknown): void {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / private mode */
  }
}

export { KEY as TRAIN_BOOKING_SESSION_KEY };
