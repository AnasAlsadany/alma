import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../../environments/environment.development';
import {
    FlightDetailsApiResponse,
    TravelerPreference,
} from '../models/flight-details.model';
import { FlightSearchRequest } from '../models/flight-search.model';
import { EmployeePreferencesPayload } from '../../../../../corporate/models/employee-preferences.model';

export interface UserPreferencesApiResponse {
    success?: boolean;
    message?: string;
    data?: TravelerPreference & {
        user_id?: number;
    };
}

@Injectable({
    providedIn: 'root'
})
export class FlightDetailsService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = environment.API_URL;

    getFlightDetails(
        flightId: number,
        payload: FlightSearchRequest,
    ): Observable<FlightDetailsApiResponse> {
        return this.http.post<FlightDetailsApiResponse>(
            `${this.apiUrl}/api/flights/${flightId}/details`,
            payload,
        );
    }

    updateUserPreferences(
        userId: number,
        payload: EmployeePreferencesPayload,
    ): Observable<UserPreferencesApiResponse> {
        return this.http.put<UserPreferencesApiResponse>(
            `${this.apiUrl}/api/users/${userId}/preferences`,
            payload,
        );
    }
}
