import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../../environments/environment.development';
import { FlightSearchRequest, FlightSearchApiResponse } from '../models/flight-search.model';
@Injectable({
    providedIn: 'root'
})
export class FlightsSearchService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = environment.API_URL;
    searchFlights(request: FlightSearchRequest): Observable<FlightSearchApiResponse> {
        return this.http.post<FlightSearchApiResponse>(`${this.apiUrl}/api/flights/search`, request);
    }
    shareItinerary(flightId: number, payload: {
        to_emails: string[];
        message: string;
    }): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/api/flights/${flightId}/share-itinerary`, payload);
    }
}
