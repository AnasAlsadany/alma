import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { BookingDetails } from '../models/booking-details.interface';
import {
  ApprovalRequestStatus,
  PENDING_APPROVAL_QUEUE_STATUSES,
  CANCELLED_APPROVAL_QUEUE_STATUSES,
  assertApprovalApiSuccess,
  extractApprovalRequestDetail,
  normalizeApprovalRequestsList,
  parseHotelStayDatesFromTripName,
  parseTripRouteFromName,
} from '../models/approval-request.model';

export type { ApprovalRequestStatus };
export { PENDING_APPROVAL_QUEUE_STATUSES, CANCELLED_APPROVAL_QUEUE_STATUSES };

export interface ApprovalQueueMetadata {
  trip_name?: string;
  traveler_name?: string;
  cost_center?: string;
  booking_type?: string;
  booking_for?: string;
  service_type: string;
  trip_status?: string;
  total_cost?: number;
  total_amount?: number;
  currency?: string;
  departure_date?: string;
  return_date?: string;
  booking_reference?: string | null;
  is_in_policy?: boolean;
  payment_method?: string;
  [key: string]: unknown;
}

export interface ApprovalQueueActions {
  can_approve: boolean;
  can_reject: boolean;
  disabled_reason: string | null;
  waiting_for_approver_name: string | null;
  actor_level: number | null;
  current_level: number;
}

export interface ApprovalQueueRequester {
  id: number;
  name: string;
  email: string;
  phone_number?: string;
  profile_image?: string | null;
  role?: string;
  parent_id?: number;
  is_active?: boolean;
  type?: string | null;
  created_at?: string;
  updated_at?: string;
  classification_id?: number | null;
  grade_id?: number | null;
  cost_center_id?: number | null;
  totp_enabled?: boolean;
  totp_verified_at?: string | null;
  profile_image_url?: string;
}

export interface ApprovalQueueApprover {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image: string | null;
  profile_image_url: string;
  role: string;
  is_active: boolean;
  parent_id: number;
  classification_id: number | null;
  created_at: string;
  updated_at: string;
  corporate_profile?: any;
  parent?: any;
}

export interface ApprovalFlow {
  id: number;
  name: string;
  type: string;
  workflow_trigger: string;
  is_default: boolean;
  is_active: boolean;
  corporate_admin_id: number;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface ApprovalQueueItem {
  id: number;
  approval_flow_id: number;
  trip_id: string;
  booking_id: number;
  requester_id: number;
  status: string;
  policy_status?: string;
  approval_mode?: string;
  trip_name?: string;
  current_approver_id?: number;
  approval_level?: number;
  metadata: ApprovalQueueMetadata;
  requester_comments?: string;
  created_at: string;
  updated_at: string;
  approved_at: string | null;
  rejected_at: string | null;
  requester: ApprovalQueueRequester;
  currentApprover?: ApprovalQueueApprover;
  approval_flow?: ApprovalFlow;
  current_approver?: ApprovalQueueApprover;
  can_approve?: boolean;
  can_reject?: boolean;
  actions?: ApprovalQueueActions;
  histories?: unknown[];
}

export interface ApprovalQueueResponse {
  success: boolean;
  data: {
    current_page: number;
    data: ApprovalQueueItem[];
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
  };
}

export interface ApprovalQueueParams {
  status?: ApprovalRequestStatus | ApprovalRequestStatus[] | string;
  for_me?: boolean;
  per_page?: number;
  page?: number;
  search?: string;
  booking_type?: string;
  service_type?: string;
  cost_center?: string;
}

export interface Trip {
  trip_id: string;
  type: string;
  provider: string;
  from?: string;
  to?: string;
  location?: string;
  departure_date?: string;
  return_date?: string;
  check_in?: string;
  check_out?: string;
  applied_on?: string;
  booked_on?: string;
  start_date?: string;
  end_date?: string;
  arrival_date?: string;
  requested_on: string;
  fare_class?: string;
  meal_plan?: string;
  visa_type?: string;
  visa_plan?: string;
  duration_days?: number;
  ship_name?: string;
  room_category?: string;
  excursion_type?: string;
  insurance_type?: string;
  destination?: string;
  plan_type?: string;
  data_type?: string;
  pickup_location?: string;
  rating?: number;
  price?: {
    amount: number;
    currency: string;
  };
  status: string;
}

export interface ApprovalData {
  employee: {
    name: string;
    employee_id: string;
    companions: number;
    department: string;
  };
  trips: Trip[];
  policy: {
    note: string;
  };
}

export function resolveApprovalTripPrice(
  metadata: ApprovalQueueMetadata | Record<string, unknown>
): Trip['price'] | undefined {
  const raw = metadata as Record<string, unknown>;
  const amount = Number(raw['total_amount'] ?? raw['total_cost']);
  if (!Number.isFinite(amount)) {
    return undefined;
  }
  return {
    amount,
    currency: String(raw['currency'] ?? 'SAR'),
  };
}

export function normalizeApprovalQueueItem(raw: Record<string, unknown>): ApprovalQueueItem {
  const metadataRaw = (raw['metadata'] as Record<string, unknown>) ?? {};
  const tripName = String(raw['trip_name'] ?? metadataRaw['trip_name'] ?? '').trim();
  const bookingId = Number(raw['booking_id']);
  const totalRaw = metadataRaw['total_amount'] ?? metadataRaw['total_cost'];
  const total = Number(totalRaw);

  const metadata: ApprovalQueueMetadata = {
    ...metadataRaw,
    trip_name: tripName,
    service_type: String(metadataRaw['service_type'] ?? ''),
    booking_type: String(metadataRaw['booking_type'] ?? metadataRaw['booking_for'] ?? ''),
    total_cost: Number.isFinite(total) ? total : undefined,
    total_amount: Number.isFinite(total) ? total : undefined,
    currency: String(metadataRaw['currency'] ?? 'SAR'),
  };

  const tripId =
    raw['trip_id'] != null
      ? String(raw['trip_id'])
      : String(Number.isFinite(bookingId) ? bookingId : raw['id']);

  return {
    id: Number(raw['id']),
    approval_flow_id: Number(raw['approval_flow_id'] ?? 0),
    trip_id: tripId,
    booking_id: bookingId,
    requester_id: Number(raw['requester_id']),
    status: String(raw['status'] ?? ''),
    policy_status: raw['policy_status'] != null ? String(raw['policy_status']) : undefined,
    approval_mode: raw['approval_mode'] != null ? String(raw['approval_mode']) : undefined,
    trip_name: tripName || undefined,
    metadata,
    requester_comments:
      raw['requester_comments'] != null ? String(raw['requester_comments']) : undefined,
    created_at: String(raw['created_at'] ?? ''),
    updated_at: String(raw['updated_at'] ?? ''),
    approved_at: (raw['approved_at'] as string | null) ?? null,
    rejected_at: (raw['rejected_at'] as string | null) ?? null,
    requester: (raw['requester'] as ApprovalQueueRequester) ?? {
      id: Number(raw['requester_id']),
      name: '',
      email: '',
    },
    approval_flow: raw['approval_flow'] as ApprovalFlow | undefined,
    current_approver:
      (raw['corporate_admin'] as ApprovalQueueApprover) ??
      (raw['current_approver'] as ApprovalQueueApprover),
    can_approve: raw['can_approve'] as boolean | undefined,
    can_reject: raw['can_reject'] as boolean | undefined,
    actions: raw['actions'] as ApprovalQueueActions | undefined,
    histories: raw['histories'] as unknown[] | undefined,
  };
}

export function mapServiceTypeToTripType(serviceType: string): string {
  const typeMap: Record<string, string> = {
    flight: 'flight',
    airline: 'flight',
    hotel: 'hotel',
    car_rental: 'car_rental',
    transfer: 'transfer',
    visa: 'visa',
    insurance: 'insurance',
    holidays: 'holidays',
    cruise: 'cruise',
    esim: 'esim',
    excursion: 'excursion',
    train: 'train',
  };
  return typeMap[serviceType] || serviceType;
}

export function mapApprovalQueueItemToTrip(
  item: ApprovalQueueItem,
  statusOverride?: string
): Trip {
  const metadata = item.metadata;
  const serviceType = metadata.service_type;
  const tripName = metadata.trip_name || item.trip_name || '';
  const meta = metadata as Record<string, unknown>;

  let from: string | undefined;
  let to: string | undefined;
  let checkIn: string | undefined;
  let checkOut: string | undefined;

  if (serviceType === 'flight' || serviceType === 'train' || serviceType === 'airline') {
    if (meta['departure_airport_code'] && meta['arrival_airport_code']) {
      from = `${meta['departure_city'] || ''} (${meta['departure_airport_code']})`.trim();
      to = `${meta['arrival_city'] || ''} (${meta['arrival_airport_code']})`.trim();
    } else {
      const route = parseTripRouteFromName(tripName);
      from = route.from;
      to = route.to;
    }
  }

  if (serviceType === 'hotel') {
    const dates = parseHotelStayDatesFromTripName(tripName);
    checkIn = dates.checkIn || metadata.departure_date;
    checkOut = dates.checkOut || metadata.return_date;
  }

  return {
    trip_id: item.trip_id,
    type: mapServiceTypeToTripType(serviceType),
    provider: tripName || serviceType,
    location: tripName,
    from,
    to,
    departure_date: metadata.departure_date,
    return_date: metadata.return_date,
    check_in: checkIn || metadata.departure_date,
    check_out: checkOut || metadata.return_date,
    start_date: metadata.departure_date,
    end_date: metadata.return_date,
    applied_on: metadata.departure_date,
    booked_on: item.approved_at || item.created_at,
    requested_on: item.created_at,
    fare_class:
      (meta['fare_class'] as string) || (meta['class'] as string) || (meta['fareClass'] as string),
    meal_plan: (meta['meal_plan'] as string) || (meta['mealPlan'] as string),
    visa_type: (meta['visa_type'] as string) || (meta['visaType'] as string),
    visa_plan: (meta['visa_plan'] as string) || (meta['visaPlan'] as string),
    insurance_type: (meta['insurance_type'] as string) || (meta['insuranceType'] as string),
    plan_type: (meta['plan_type'] as string) || (meta['planType'] as string),
    data_type: (meta['data_type'] as string) || (meta['dataType'] as string),
    pickup_location: (meta['pickup_location'] as string) || (meta['pickupLocation'] as string),
    rating: meta['rating'] as number | undefined,
    duration_days: (meta['duration_days'] as number) || (meta['durationDays'] as number),
    ship_name: (meta['ship_name'] as string) || (meta['shipName'] as string),
    room_category: (meta['room_category'] as string) || (meta['roomCategory'] as string),
    excursion_type: (meta['excursion_type'] as string) || (meta['excursionType'] as string),
    price: resolveApprovalTripPrice(metadata),
    status: statusOverride ?? item.status,
  };
}

export function buildApprovalDataFromItems(items: ApprovalQueueItem[]): ApprovalData {
  return {
    employee: {
      name: items[0]?.requester?.name || '',
      employee_id: items[0]?.requester_id?.toString() || '',
      companions: 0,
      department: items[0]?.metadata.cost_center || '',
    },
    trips: items.map((item) => mapApprovalQueueItemToTrip(item)),
    policy: {
      note: 'When an employee is sending a trip request to you for booking, you are able to accept or reject the request with valid reason.',
    },
  };
}

export function hasApprovalTripPrice(trip: { price?: Trip['price'] }): boolean {
  const amount = trip.price?.amount;
  return amount != null && Number.isFinite(Number(amount));
}

export function formatApprovalTripPrice(trip: { price?: Trip['price'] }): string {
  if (!hasApprovalTripPrice(trip)) {
    return '';
  }
  const amount = Number(trip.price!.amount);
  const currency = trip.price!.currency || 'SAR';
  return `${currency} ${amount.toLocaleString()}`;
}

@Injectable({
  providedIn: 'root'
})
export class ApprovalService {
  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = environment.API_URL;
  private readonly APPROVAL_REQUESTS_URL = `${this.API_BASE_URL}/api/approval-requests`;

  getApprovalQueue(params?: ApprovalQueueParams): Observable<ApprovalQueueResponse> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.status !== undefined && params.status !== null && params.status !== '') {
        const statusValue = Array.isArray(params.status)
          ? params.status.join(',')
          : String(params.status);
        httpParams = httpParams.set('status', statusValue);
      }

      if (params.per_page) {
        httpParams = httpParams.set('per_page', params.per_page.toString());
      }
      if (params.page) {
        httpParams = httpParams.set('page', params.page.toString());
      }
      if (params.search) {
        httpParams = httpParams.set('search', params.search);
      }
      if (params.booking_type) {
        httpParams = httpParams.set('booking_type', params.booking_type);
      }
      if (params.service_type) {
        httpParams = httpParams.set('service_type', params.service_type);
      }
      if (params.cost_center) {
        httpParams = httpParams.set('cost_center', params.cost_center);
      }
    }

    return this.http
      .get<unknown>(this.APPROVAL_REQUESTS_URL, { params: httpParams })
      .pipe(
        map((response) => {
          assertApprovalApiSuccess(response, 'Failed to load approval queue');
          const page = normalizeApprovalRequestsList<Record<string, unknown>>(response);
          const items = page.data.map((raw) => normalizeApprovalQueueItem(raw));
          return {
            success: (response as { success?: boolean })?.success ?? true,
            data: { ...page, data: items },
          };
        })
      );
  }

  getApprovalQueueById(id: number): Observable<{ success: boolean; data: ApprovalQueueItem }> {
    return this.http.get<unknown>(`${this.APPROVAL_REQUESTS_URL}/${id}`).pipe(
      map((response) => {
        assertApprovalApiSuccess(response, 'Failed to load approval request');
        const detail = extractApprovalRequestDetail<{ id: number } & Record<string, unknown>>(
          response
        );
        if (!detail) {
          const message =
            (response as { message?: string })?.message?.trim() ||
            'Failed to load approval request';
          throw new Error(message);
        }

        return {
          success: (response as { success?: boolean })?.success ?? true,
          data: normalizeApprovalQueueItem(detail),
        };
      })
    );
  }

  approveTrip(id: number, comments?: string): Observable<any> {
    const payload: Record<string, string> = {};
    if (comments) {
      payload['comments'] = comments;
    }
    return this.http.post<unknown>(`${this.APPROVAL_REQUESTS_URL}/${id}/approve`, payload).pipe(
      map((response) => {
        assertApprovalApiSuccess(response, 'Failed to approve trip');
        return response;
      })
    );
  }

  declineTrip(id: number, reason: string): Observable<any> {
    return this.http.post<unknown>(`${this.APPROVAL_REQUESTS_URL}/${id}/reject`, { reason }).pipe(
      map((response) => {
        assertApprovalApiSuccess(response, 'Failed to reject trip');
        return response;
      })
    );
  }

  getBookingDetails(id: string | number): Observable<BookingDetails> {
    const approvalId = typeof id === 'string' ? parseInt(id, 10) : id;

    return this.getApprovalQueueById(approvalId).pipe(
      map((response) => {
        if (!response.success || !response.data) {
          throw new Error('Failed to load booking details');
        }

        const item = response.data;
        const metadata = item.metadata;

        let status: 'New' | 'In Progress' | 'Approved' | 'Rejected' | 'Cancelled' = 'New';
        if (item.status === 'approved') status = 'Approved';
        else if (item.status === 'rejected') status = 'Rejected';
        else if (item.status === 'cancelled') status = 'Cancelled';
        else if (item.status === 'pending' || item.status === 'awaiting_corporate_admin') {
          status = 'In Progress';
        }

        const bookingType = metadata.booking_type || metadata.booking_for || 'business';
        let tripType: 'Business' | 'Guest' | 'Personal' = 'Business';
        if (bookingType === 'guest') tripType = 'Guest';
        else if (bookingType === 'personal') tripType = 'Personal';

        const price = resolveApprovalTripPrice(metadata);

        const bookingDetails: BookingDetails = {
          tripId: item.trip_id,
          tripDate: metadata.departure_date || item.created_at,
          tripType: tripType,
          tripName: metadata.trip_name || item.trip_name || '',
          status: status,
          travelers: [
            {
              name: item.requester.name,
              role: item.requester.role || 'Employee',
              isPrimary: true
            }
          ],
          requestedBy: item.requester.name,
          requestedOn: item.created_at,
          approvedOn: item.approved_at || undefined,
          cancelledOn: item.rejected_at || undefined,
          cancellationReason: item.requester_comments || undefined,
          approvalBy: item.current_approver?.name || undefined,
          costCenter: metadata.cost_center,
          fareSummary: {
            baseFare: {},
            total: price?.amount ?? 0,
            currency: price?.currency || 'SAR'
          },
          isCorporate: true
        };

        if (metadata.service_type === 'flight' || metadata.service_type === 'transfer') {
          bookingDetails.flight = {
            airline: metadata.trip_name || 'Flight',
            flightNumber: item.booking_id?.toString() || 'N/A',
            departure: {
              airport: metadata.trip_name || 'Departure',
              airportCode: 'DEP',
              date: metadata.departure_date || '',
              time: ''
            },
            arrival: {
              airport: metadata.trip_name || 'Arrival',
              airportCode: 'ARR',
              date: metadata.return_date || '',
              time: ''
            },
            class: 'Economy'
          };
          bookingDetails.fareSummary.baseFare.flight = price?.amount;
        } else if (metadata.service_type === 'hotel') {
          bookingDetails.hotel = {
            name: metadata.trip_name || '',
            location: metadata.trip_name || '',
            checkIn: metadata.departure_date || '',
            checkOut: metadata.return_date || '',
          };
          bookingDetails.fareSummary.baseFare.room = price?.amount;
        } else if (metadata.service_type === 'car_rental' || metadata.service_type === 'transfer') {
          bookingDetails.rentalCar = {
            type: metadata.service_type,
            pickupLocation: metadata.trip_name || '',
            date: metadata.departure_date || '',
          };
          bookingDetails.fareSummary.baseFare.rentalCar = price?.amount;
        }

        return bookingDetails;
      })
    );
  }
}
