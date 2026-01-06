import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';
import { BookingDetails } from '../models/booking-details.interface';

// API Response Interfaces
export interface ApprovalQueueMetadata {
  trip_name: string;
  traveler_name: string;
  cost_center: string;
  booking_type: string;
  service_type: string;
  trip_status: string;
  total_cost: number;
  currency: string;
  departure_date: string;
  return_date: string;
}

export interface ApprovalQueueRequester {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  profile_image: string | null;
  role: string;
  parent_id: number;
  is_active: boolean;
  type: string | null;
  created_at: string;
  updated_at: string;
  classification_id: number | null;
  grade_id: number | null;
  cost_center_id: number | null;
  totp_enabled: boolean;
  totp_verified_at: string | null;
  profile_image_url: string;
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
  current_approver_id: number;
  approval_level: number;
  metadata: ApprovalQueueMetadata;
  requester_comments: string;
  created_at: string;
  updated_at: string;
  approved_at: string | null;
  rejected_at: string | null;
  requester: ApprovalQueueRequester;
  currentApprover: ApprovalQueueApprover;
  approval_flow: ApprovalFlow;
  current_approver: ApprovalQueueApprover;
  histories: any[];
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
  status?: 'pending' | 'approved' | 'rejected';
  for_me?: boolean;
  per_page?: number;
  page?: number;
  search?: string;
  booking_type?: string;
  service_type?: string;
  cost_center?: string;
}

// Legacy interfaces for backward compatibility
export interface Trip {
  trip_id: string;
  type: string;
  provider: string;
  from?: string;
  to?: string;
  location?: string;
  departure_date?: string;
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
  insurance_type?: string;
  destination?: string;
  plan_type?: string;
  data_type?: string;
  pickup_location?: string;
  rating?: number;
  price: {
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

@Injectable({
  providedIn: 'root'
})
export class ApprovalService {
  private readonly API_BASE_URL = environment.API_URL;
  private readonly APPROVAL_QUEUE_URL = `${this.API_BASE_URL}/api/approval-queue`;

  constructor(private http: HttpClient) { }

  /**
   * Get approval queue with filters and pagination
   * @param params - Query parameters for filtering and pagination
   * @returns Observable<ApprovalQueueResponse>
   */
  getApprovalQueue(params?: ApprovalQueueParams): Observable<ApprovalQueueResponse> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.status) {
        httpParams = httpParams.set('status', params.status);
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

    return this.http.get<ApprovalQueueResponse>(this.APPROVAL_QUEUE_URL, { params: httpParams });
  }

  /**
   * Get approval queue item by ID
   * @param id - Approval queue item ID
   * @returns Observable<ApprovalQueueItem>
   */
  getApprovalQueueById(id: number): Observable<{ success: boolean; data: ApprovalQueueItem }> {
    return this.http.get<{ success: boolean; data: ApprovalQueueItem }>(`${this.APPROVAL_QUEUE_URL}/${id}`);
  }


  /**
   * Approve an approval queue item
   * @param id - Approval queue item ID
   * @param comments - Optional approval comments
   * @returns Observable<any>
   */
  approveTrip(id: number, comments?: string): Observable<any> {
    const payload: any = {};
    if (comments) {
      payload.comments = comments;
    }
    return this.http.post(`${this.APPROVAL_QUEUE_URL}/${id}/approve`, payload);
  }

  /**
   * Reject/Decline an approval queue item
   * @param id - Approval queue item ID
   * @param reason - Rejection reason (required)
   * @returns Observable<any>
   */
  declineTrip(id: number, reason: string): Observable<any> {
    return this.http.post(`${this.APPROVAL_QUEUE_URL}/${id}/reject`, { reason });
  }

  /**
   * Get booking details by approval queue ID
   * Transforms API response to BookingDetails format
   * @param id - Approval queue item ID (number or string)
   * @returns Observable<BookingDetails>
   */
  getBookingDetails(id: string | number): Observable<BookingDetails> {
    const approvalId = typeof id === 'string' ? parseInt(id, 10) : id;

    return this.getApprovalQueueById(approvalId).pipe(
      map((response) => {
        if (!response.success || !response.data) {
          throw new Error('Invalid response from API');
        }

        const item = response.data;
        const metadata = item.metadata;

        // Transform status
        let status: 'New' | 'In Progress' | 'Approved' | 'Rejected' | 'Cancelled' = 'New';
        if (item.status === 'approved') status = 'Approved';
        else if (item.status === 'rejected') status = 'Rejected';
        else if (item.status === 'pending') status = 'In Progress';

        // Transform booking type
        let tripType: 'Business' | 'Guest' | 'Personal' = 'Business';
        if (metadata.booking_type === 'guest') tripType = 'Guest';
        else if (metadata.booking_type === 'personal') tripType = 'Personal';

        // Build booking details
        const bookingDetails: BookingDetails = {
          tripId: item.trip_id,
          tripDate: metadata.departure_date || item.created_at,
          tripType: tripType,
          tripName: metadata.trip_name,
          status: status,
          travelers: [
            {
              name: item.requester.name,
              role: item.requester.role,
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
            total: metadata.total_cost,
            currency: metadata.currency
          },
          isCorporate: true
        };

        // Add service-specific details based on service_type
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
          bookingDetails.fareSummary.baseFare.flight = metadata.total_cost;
        } else if (metadata.service_type === 'hotel') {
          bookingDetails.hotel = {
            name: metadata.trip_name,
            location: metadata.trip_name,
            checkIn: metadata.departure_date,
            checkOut: metadata.return_date
          };
          bookingDetails.fareSummary.baseFare.room = metadata.total_cost;
        } else if (metadata.service_type === 'car_rental' || metadata.service_type === 'transfer') {
          bookingDetails.rentalCar = {
            type: metadata.service_type,
            pickupLocation: metadata.trip_name,
            date: metadata.departure_date
          };
          bookingDetails.fareSummary.baseFare.rentalCar = metadata.total_cost;
        }

        return bookingDetails;
      })
    );
  }
}
