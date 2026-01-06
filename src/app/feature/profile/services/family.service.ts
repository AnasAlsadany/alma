import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface FamilyMember {
  id?: string;
  title?: string;                    // optional, string, max:10
  firstname: string;                 // required, string, max:255
  middlename?: string;               // optional, string, max:255
  lastname: string;                  // required, string, max:255
  relation: string;                  // required, enum: sister,brother,wife,daughter,son,father,mother
  gender: string;                    // required, enum: Male,Female
  date_of_birth: string;             // required, date, before:today
  is_saudi_national?: boolean;       // optional, boolean
  phone_number?: string;             // optional, string, max:20
  email?: string;                    // optional, email, max:255
  identity?: string;                 // optional, string, max:50
  identity_name?: string;            // optional, string, max:255
  passport_number?: string;          // optional, string, max:255
  passport_expiry_date?: string;     // optional, date, after:issue_date
  passport_name?: string;            // optional, string, max:255
  passport_country_id?: number;      // optional, integer, exists:countries,id
  iqama_name?: string;               // optional, string, max:255
  iqama_country_id?: number;         // optional, integer, exists:countries,id
  iqama_number?: string;             // optional, string, max:255
  iqama_expiry_date?: string;        // optional, date, after:iqama_issue_date
  iqama_issue_date?: string;         // optional, date, before_or_equal:today
  national_name?: string;            // optional, string, max:255
  national_number?: string;          // optional, string, max:255
  national_expiry_date?: string;     // optional, date, after:national_issue_date
  national_issue_date?: string;      // optional, date, before_or_equal:today
  issue_date?: string;               // optional, date, before_or_equal:today
  nationality?: string;              // optional, string, max:255
  is_emergency_contact?: boolean;    // optional, boolean
  notes?: string;                    // optional, string, max:1000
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

  constructor(private http: HttpClient) {}

  /**
   * Get all family members
   * @returns Observable<FamilyMember[]>
   */
  getAllFamilyMembers(): Observable<FamilyMember[]> {
    return this.http.get<FamilyMember[]>(this.API_BASE_URL);
  }

  /**
   * Get a specific family member by ID
   * @param id - Family member ID
   * @returns Observable<FamilyMember>
   */
  getFamilyMemberById(id: string): Observable<FamilyMember> {
    return this.http.get<FamilyMember>(`${this.API_BASE_URL}/${id}`);
  }

  /**
   * Create a new family member
   * @param familyMember - Family member data
   * @returns Observable<FamilyMember>
   */
  createFamilyMember(familyMember: CreateFamilyMemberRequest): Observable<FamilyMember> {
    return this.http.post<FamilyMember>(this.API_BASE_URL, familyMember);
  }

  /**
   * Update an existing family member
   * @param id - Family member ID
   * @param familyMember - Updated family member data
   * @returns Observable<FamilyMember>
   */
  updateFamilyMember(id: string, familyMember: UpdateFamilyMemberRequest): Observable<FamilyMember> {
    return this.http.put<FamilyMember>(`${this.API_BASE_URL}/${id}`, familyMember);
  }

  /**
   * Delete a family member
   * @param id - Family member ID
   * @returns Observable<any>
   */
  deleteFamilyMember(id: string): Observable<any> {
    return this.http.delete(`${this.API_BASE_URL}/${id}`);
  }
}
