import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContactUsRequest } from '../Model/contact-us.model';
import { environment } from 'src/environments/environment.development';

@Injectable({ providedIn: 'root' })
export class ContactUsService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.API_URL;

  submit(payload: ContactUsRequest): Observable<unknown> {
    return this.http.post(`${this.apiBaseUrl}/api/v1/contact-us`, payload);
  }
}
