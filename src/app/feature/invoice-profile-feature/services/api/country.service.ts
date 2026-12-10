import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import type { Country } from '../models/invoice-profile-api.model';

@Injectable({
  providedIn: 'root',
})
export class CountryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/countries`;

  getCountries(): Observable<Country[]> {
    return this.http.get<Country[]>(this.baseUrl);
  }
}
