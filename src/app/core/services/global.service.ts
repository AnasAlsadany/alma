import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class GlobalService {
  private API_URL = environment.API_URL;

  constructor(private http: HttpClient) {}

  getTitle(): Observable<string> {
    return this.http.get<string>(`${this.API_URL}/api/titles`);
  }

  getCountries(): Observable<string> {
    return this.http.get<string>(`${this.API_URL}/api/countries`);
  }

  authService(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/api/auth/profile`);
  }

  changeAuthUserPicture(picture: File): Observable<any> {
    const formData = new FormData();
    formData.append('profile_image', picture);
    return this.http.post<any>(`${this.API_URL}/api/auth/profile/upload-image`, formData);
  }
}
