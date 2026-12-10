import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { catalogApiResponse, countries, airlines, airports, cities } from '../models/policy-catalog';

@Injectable({
  providedIn: 'root'
})
export class PolicyCatalogService {

  private readonly http = inject(HttpClient);
  private readonly API_BASE_URL = environment.API_URL;

  getCountries(): Observable<catalogApiResponse<countries>> {
    return this.http.get<catalogApiResponse<countries>>(`${this.API_BASE_URL}/api/v1/advance-corporate-config/catalog/countries`);
  }

  getAirlines(): Observable<catalogApiResponse<airlines>> {
    return this.http.get<catalogApiResponse<airlines>>(`${this.API_BASE_URL}/api/v1/advance-corporate-config/catalog/airlines`);
  }

  getAirports(): Observable<catalogApiResponse<airports>> {
    return this.http.get<catalogApiResponse<airports>>(`${this.API_BASE_URL}/api/v1/advance-corporate-config/catalog/airports`);
  }

  getCities(): Observable<catalogApiResponse<cities>> {
    return this.http.get<catalogApiResponse<cities>>(
      `${this.API_BASE_URL}/api/v1/advance-corporate-config/catalog/cities`,
    );
  }
  getRestrictiontypes(): Observable<catalogApiResponse<airports>> {
    return this.http.get<catalogApiResponse<airports>>(`${this.API_BASE_URL}/api/v1/advance-corporate-config/catalog/airports`);
  }

}
