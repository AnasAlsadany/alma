import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

import type { ActiveBookingMapItem } from '../models/active-bookings.model';
import { ACTIVE_BOOKINGS_MOCK } from '../mock/active-bookings.mock';

@Injectable({ providedIn: 'root' })
export class ActiveBookingsService {
  private readonly useMock = true;
  private readonly apiUrl = '/api/active-bookings';

  constructor(private readonly http: HttpClient) {}

  getActiveBookings(): Observable<ActiveBookingMapItem[]> {
    if (this.useMock) {
      return of(ACTIVE_BOOKINGS_MOCK).pipe(delay(500));
    }
    return this.http.get<ActiveBookingMapItem[]>(this.apiUrl);
  }
}
