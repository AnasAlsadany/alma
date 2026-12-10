import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface FamilyMember {
  id?: string;
  title?: string;
  firstname: string;
  middlename?: string;
  lastname: string;
  relation: string;
  gender: string;
  date_of_birth: string;
  is_saudi_national?: boolean;
  phone_number?: string;
  email?: string;
  identity?: string;
  identity_name?: string;
  passport_number?: string;
  passport_expiry_date?: string;
  passport_name?: string;
  passport_country_id?: number;
  iqama_name?: string;
  iqama_country_id?: number;
  iqama_number?: string;
  iqama_expiry_date?: string;
  iqama_issue_date?: string;
  national_name?: string;
  national_number?: string;
  national_expiry_date?: string;
  national_issue_date?: string;
  issue_date?: string;
  nationality?: string;
  is_emergency_contact?: boolean;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateFamilyMemberRequest {
  title?: string;
  firstname: string;
  middlename?: string;
  lastname: string;
  relation: string;
  gender: string;
  date_of_birth: string;
  is_saudi_national?: boolean;
  phone_number?: string;
  email?: string;
  identity?: string;
  identity_name?: string;
  passport_number?: string;
  passport_expiry_date?: string;
  passport_name?: string;
  passport_country_id?: number;
  iqama_name?: string;
  iqama_country_id?: number;
  iqama_number?: string;
  iqama_expiry_date?: string;
  iqama_issue_date?: string;
  national_name?: string;
  national_number?: string;
  national_expiry_date?: string;
  national_issue_date?: string;
  issue_date?: string;
  nationality?: string;
  is_emergency_contact?: boolean;
  notes?: string;
}

export interface UpdateFamilyMemberRequest extends Partial<CreateFamilyMemberRequest> {}

@Injectable({
  providedIn: 'root'
})
export class FamilyService {
  private readonly API_BASE_URL = `${environment.API_URL}/api/auth/family`;

  private readonly http = inject(HttpClient);

  getAllFamilyMembers(): Observable<FamilyMember[]> {
    return this.http.get<FamilyMember[]>(this.API_BASE_URL);
  }

  getFamilyMemberById(id: string): Observable<FamilyMember> {
    return this.http.get<FamilyMember>(`${this.API_BASE_URL}/${id}`);
  }

  createFamilyMember(familyMember: CreateFamilyMemberRequest): Observable<FamilyMember> {
    return this.http.post<FamilyMember>(this.API_BASE_URL, familyMember);
  }

  updateFamilyMember(id: string, familyMember: UpdateFamilyMemberRequest): Observable<FamilyMember> {
    return this.http.put<FamilyMember>(`${this.API_BASE_URL}/${id}`, familyMember);
  }

  deleteFamilyMember(id: string): Observable<any> {
    return this.http.delete(`${this.API_BASE_URL}/${id}`);
  }
}