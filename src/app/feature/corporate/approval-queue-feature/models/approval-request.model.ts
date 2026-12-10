export type ApprovalRequestStatus =
  | 'pending'
  | 'awaiting_corporate_admin'
  | 'approved'
  | 'rejected'
  | 'cancelled';

export const PENDING_APPROVAL_QUEUE_STATUSES: ApprovalRequestStatus[] = [
  'pending',
  'awaiting_corporate_admin',
];

export const CANCELLED_APPROVAL_QUEUE_STATUSES: ApprovalRequestStatus[] = [
  'cancelled',
  'rejected',
];

export interface ApprovalRequestListMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
}

export interface PaginatedApprovalRequests<T = unknown> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: Array<{
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
  }>;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export function extractApprovalRequestDetail<T extends { id: number }>(response: unknown): T | null {
  const raw = (response as { data?: T })?.data ?? response;
  if (!raw || typeof raw !== 'object' || !('id' in raw) || (raw as T).id == null) {
    return null;
  }

  return raw as T;
}

export interface ApprovalApiResponse {
  success?: boolean;
  message?: string;
  code?: string;
  errors?: Record<string, string | string[]>;
}

export function assertApprovalApiSuccess(response: unknown, fallback: string): void {
  const body = response as ApprovalApiResponse;
  if (body?.success === false) {
    throw new Error(body.message?.trim() || fallback);
  }
}

function messageFromApiBody(body: unknown): string | null {
  if (!body || typeof body !== 'object') {
    return null;
  }

  const api = body as ApprovalApiResponse;
  if (api.message?.trim()) {
    return api.message.trim();
  }

  if (api.errors) {
    for (const value of Object.values(api.errors)) {
      if (Array.isArray(value) && value[0]) {
        return value[0];
      }
      if (typeof value === 'string' && value) {
        return value;
      }
    }
  }

  return null;
}

export function extractApprovalRequestErrorMessage(error: unknown, fallback: string): string {
  const httpBody =
    error && typeof error === 'object' && 'error' in error
      ? (error as { error?: unknown }).error
      : null;
  const fromHttp = messageFromApiBody(httpBody);
  if (fromHttp) {
    return fromHttp;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message.trim();
  }

  const direct = messageFromApiBody(error);
  if (direct) {
    return direct;
  }

  return fallback;
}

export function normalizeApprovalRequestsList<T = unknown>(
  response: unknown
): PaginatedApprovalRequests<T> {
  const emptyPage = (): PaginatedApprovalRequests<T> => ({
    current_page: 1,
    data: [],
    first_page_url: '',
    from: 0,
    last_page: 1,
    last_page_url: '',
    links: [],
    next_page_url: null,
    path: '',
    per_page: 15,
    prev_page_url: null,
    to: 0,
    total: 0,
  });

  if (!response || typeof response !== 'object') {
    return emptyPage();
  }

  const payload = response as {
    data?: T[] | PaginatedApprovalRequests<T>;
    meta?: ApprovalRequestListMeta;
    success?: boolean;
  };

  if (Array.isArray(payload.data)) {
    const meta = payload.meta ?? {};
    const items = payload.data;
    const total = meta.total ?? items.length;
    const perPage = meta.per_page ?? (items.length || 15);
    const currentPage = meta.current_page ?? 1;
    const lastPage = meta.last_page ?? 1;

    return {
      ...emptyPage(),
      current_page: currentPage,
      last_page: lastPage,
      per_page: perPage,
      total,
      from: total > 0 ? (currentPage - 1) * perPage + 1 : 0,
      to: total > 0 ? Math.min(currentPage * perPage, total) : 0,
      data: items,
    };
  }

  const paginated = payload.data as PaginatedApprovalRequests<T> | undefined;
  if (paginated && Array.isArray(paginated.data)) {
    return paginated;
  }

  return emptyPage();
}

export function parseTripRouteFromName(tripName: string): { from?: string; to?: string } {
  const trimmed = tripName?.trim();
  if (!trimmed) {
    return {};
  }

  const patterns = [/^(.+?)\s*[→➔]\s*(.+)$/, /^(.+?)\s+to\s+(.+)$/i];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) {
      return { from: match[1].trim(), to: match[2].trim() };
    }
  }

  return {};
}

export function parseHotelStayDatesFromTripName(tripName: string): {
  checkIn?: string;
  checkOut?: string;
} {
  const match = tripName?.match(/(\d{4}-\d{2}-\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})/i);
  if (!match) {
    return {};
  }

  return { checkIn: match[1], checkOut: match[2] };
}
