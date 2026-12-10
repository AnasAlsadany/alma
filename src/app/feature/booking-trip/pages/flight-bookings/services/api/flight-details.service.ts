import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../../environments/environment.development';
import { FlightDetailsApiResponse } from '../models/flight-details.model';
import { FlightSearchRequest } from '../models/flight-search.model';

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
}
