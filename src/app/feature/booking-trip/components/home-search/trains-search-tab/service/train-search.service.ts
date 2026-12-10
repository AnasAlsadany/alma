import { Injectable } from '@angular/core';
import { TrainSearchType } from '../../../../pages/trains-booking/services/models/train.model';
import { buildSearchTravelers } from '../../../../utils/helpers/search-travelers.util';

export type AccountPrefix = 'corporate' | 'staff' | 'alma' | '';

export interface SegmentFormValue {
  from_city_id: number | null;
  to_city_id: number | null;
  departure_date: string;
}

export interface TrainSearchFormValue {
  search_type: TrainSearchType;
  from_city_id: number | null;
  to_city_id: number | null;
  departure_date: string;
  return_date: string;
  class: string;
  booking_for: (string | number)[];
  add_hotel: boolean;
  add_car: boolean;
  segments?: SegmentFormValue[];
}

export interface NavigationQueryParams {
  search_type: string;
  from_city_id: number | null;
  to_city_id: number | null;
  departure_date: string;
  class: string;
  booking_for?: number;
  travelers?: string;
  return_date?: string;
  segments?: string;
}

export const TRIP_TYPES = {
  ONE_WAY: 'one_way' as const,
  ROUND_TRIP: 'round_trip' as const,
  MULTI_CITY: 'multi_city' as const,
} as const;

export const CONSTRAINTS = {
  MAX_SEGMENTS: 6,
  MIN_SEGMENTS: 1,
} as const;

const DATE_CONSTANTS = {
  WEEKDAYS: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const,
  MONTHS: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const,
} as const;

@Injectable({ providedIn: 'root' })
export class TrainSearchService {
  buildQueryParams(formValue: TrainSearchFormValue): NavigationQueryParams {
    const queryParams: NavigationQueryParams = {
      search_type: formValue.search_type,
      from_city_id: formValue.from_city_id,
      to_city_id: formValue.to_city_id,
      departure_date: formValue.departure_date,
      class: formValue.class,
    };

    if (formValue.return_date) {
      queryParams.return_date = formValue.return_date;
    }

    const ids = Array.isArray(formValue.booking_for)
      ? formValue.booking_for.map(v => Number(v)).filter(n => Number.isFinite(n) && n > 0)
      : [];
    const searchTravelers = buildSearchTravelers(ids, 'train');
    if (searchTravelers.length) {
      queryParams.travelers = JSON.stringify(searchTravelers);
      queryParams.booking_for = searchTravelers[0].traveler_id;
    }

    if (formValue.search_type === TRIP_TYPES.MULTI_CITY && Array.isArray(formValue.segments) && formValue.segments.length > 0) {
      queryParams.segments = JSON.stringify(formValue.segments);
    }

    return queryParams;
  }

  buildNavigationRoute(currentUrl: string): string {
    const prefix = this.getAccountPrefix(currentUrl);
    return prefix ? `/${prefix}/booking-trip/trains/list` : '/booking-trip/trains/list';
  }

  formatDayName(dateValue: string | null | undefined): string {
    const date = this.parseDate(dateValue);
    return date ? DATE_CONSTANTS.WEEKDAYS[date.getDay()] : '';
  }

  formatDateShort(dateValue: string | null | undefined): string {
    const date = this.parseDate(dateValue);
    if (!date) return '';
    return `${date.getDate()} ${DATE_CONSTANTS.MONTHS[date.getMonth()]}'${date.getFullYear().toString().slice(-2)}`;
  }

  isValidSegmentIndex(index: number, segmentsLength: number): boolean {
    return index >= 0 && index < segmentsLength;
  }

  private getAccountPrefix(url: string): AccountPrefix {
    if (url.includes('/corporate')) return 'corporate';
    if (url.includes('/staff')) return 'staff';
    if (url.includes('/alma')) return 'alma';
    return '';
  }

  private parseDate(dateValue: string | null | undefined): Date | null {
    if (!dateValue) return null;
    const date = new Date(dateValue);
    return isNaN(date.getTime()) ? null : date;
  }
}
