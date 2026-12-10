export type ListApiResponse<T> = T[] | { data?: T[]; items?: T[] };

export function unwrapListResponse<T>(res: ListApiResponse<T>): T[] {
  if (Array.isArray(res)) {
    return res;
  }
  return res?.data ?? res?.items ?? [];
}
