import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private readonly API_BASIC_URL = `${environment.API_URL}/api/auth/profile` ;
  private readonly API_STAFF_PROFILE_URL = `${environment.API_URL}/api/auth/profile/staff`
  private readonly API_COMPANY_CORPORATE_PROFILE_URL = `${environment.API_URL}/api/auth/profile/corporate`
  private readonly API_COMPANY_ALMA_PROFILE_URL = `${environment.API_URL}/api/auth/profile/alma`
  private readonly API_COMPANY_LIGHT_LOGO_URL = `${environment.API_URL}/api/auth/profile/upload-image-light`
  private readonly API_COMPANY_DARK_LOGO_URL = `${environment.API_URL}/api/auth/profile/upload-image-dark` ;
  private readonly API_STAFF_PASSWORD_URL = `${environment.API_URL}/api/auth/change-password`
  private readonly http = inject(HttpClient);
  getProfile(skipLoading = false){
    if (skipLoading) {
      return this.http.get<any>(`${this.API_BASIC_URL}/me`, { headers: { 'skip-loading': 'true' } });
    }
    return this.http.get<any>(`${this.API_BASIC_URL}/me`);
  }
  updateStaffProfile(data: any){
    return this.http.put<any>(this.API_STAFF_PROFILE_URL, data)
  }
  updateCorporateCompanyProfile(data: any){
    return this.http.put<any>(this.API_COMPANY_CORPORATE_PROFILE_URL, data)
  }
  updateAlmaCompanyProfile(data: any){
    return this.http.put<any>(this.API_COMPANY_ALMA_PROFILE_URL, data)
  }
  updateLightCompanyLogo(file: File){
    const formData = new FormData();
    formData.append('profile_image', file);
    return this.http.post<any>(this.API_COMPANY_LIGHT_LOGO_URL, formData);
  }
  updateDarkCompanyLogo(file: File){
    const formData = new FormData();
    formData.append('profile_image', file);
    return this.http.post<any>(this.API_COMPANY_DARK_LOGO_URL, formData);
  }
  updateStaffPassword(data: any){
    return this.http.post<any>(this.API_STAFF_PASSWORD_URL, data)
  }
}
