import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment.development';
import {
  Classification,
  CreateClassificationRequest,
  UpdateClassificationRequest,
  AssignUsersRequest,
  ClassificationListResponse
} from './classification.interface';

export type ModalType = 'grade' | 'destination';

@Injectable({
  providedIn: 'root'
})
export class ClassificationService {

  private API_BASE_URL = environment.API_URL;
  private openAddModalSubject = new BehaviorSubject<{type: ModalType, open: boolean}>({type: 'grade', open: false});
  public openAddModal$ = this.openAddModalSubject.asObservable();

  private openEditModalSubject = new BehaviorSubject<{data: any, type: ModalType} | null>(null);
  public openEditModal$ = this.openEditModalSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Modal management methods
  openAddModal(type: ModalType = 'grade'): void {
    this.openAddModalSubject.next({type, open: true});
  }

  openEditModal(data: any, type: ModalType = 'grade'): void {
    this.openEditModalSubject.next({data, type});
  }

  closeModals(): void {
    this.openAddModalSubject.next({type: 'grade', open: false});
    this.openEditModalSubject.next(null);
  }

  // API methods
  getAllClassifications(): Observable<ClassificationListResponse> {
    return this.http.get<ClassificationListResponse>(`${this.API_BASE_URL}/api/classifications`)
      .pipe(
        catchError((error: any) => {
          console.error('Error fetching classifications:', error);
          // Return mock data for development/testing
          throw error;
        })
      );
  }
  getAllGrades(): Observable<any> {
    return this.http.get<any>(`${this.API_BASE_URL}/api/grades`)
      .pipe(
        catchError((error: any) => {
          console.error('Error fetching classifications:', error);
          // Return mock data for development/testing
          throw error;
        })
      );
  }

  getClassificationById(id: number): Observable<Classification> {
    return this.http.get<Classification>(`${this.API_BASE_URL}/api/classifications/${id}`)
      .pipe(
        catchError(error => {
          console.error('Error fetching classification:', error);
          throw error;
        })
      );
  }

  createClassification(classification: CreateClassificationRequest): Observable<Classification> {
    return this.http.post<Classification>(`${this.API_BASE_URL}/api/classifications`, classification)
      .pipe(
        catchError(error => {
          console.error('Classification Service - Error creating classification:', error);
          throw error;
        })
      );
  }

  updateClassification(id: number, classification: UpdateClassificationRequest): Observable<Classification> {
    return this.http.put<Classification>(`${this.API_BASE_URL}/api/classifications/${id}`, classification)
      .pipe(
        catchError(error => {
          console.error('Error updating classification:', error);
          throw error;
        })
      );
  }

  deleteClassification(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE_URL}/api/classifications/${id}`)
      .pipe(
        catchError(error => {
          console.error('Error deleting classification:', error);
          throw error;
        })
      );
  }

  assignUsersToClassification(classificationId: number, userIds: AssignUsersRequest): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/api/classifications/${classificationId}/assign-users`, userIds)
      .pipe(
        catchError(error => {
          console.error('Error assigning users:', error);
          throw error;
        })
      );
  }

  removeUsersFromClassification(classificationId: number, userIds: AssignUsersRequest): Observable<any> {
    return this.http.post(`${this.API_BASE_URL}/api/classifications/${classificationId}/remove-users`, userIds)
      .pipe(
        catchError(error => {
          console.error('Error removing users:', error);
          throw error;
        })
      );
  }

  // Grades API methods
  createGrade(grade: any): Observable<any> {
    return this.http.post<any>(`${this.API_BASE_URL}/api/grades`, grade)
      .pipe(
        catchError(error => {
          console.error('Classification Service - Error creating grade:', error);
          throw error;
        })
      );
  }

  updateGrade(id: number, grade: any): Observable<any> {
    return this.http.put<any>(`${this.API_BASE_URL}/api/grades/${id}`, grade)
      .pipe(
        catchError(error => {
          console.error('Classification Service - Error updating grade:', error);
          throw error;
        })
      );
  }

  deleteGrade(id: number): Observable<any> {
    return this.http.delete<any>(`${this.API_BASE_URL}/api/grades/${id}`)
      .pipe(
        catchError(error => {
          console.error('Classification Service - Error deleting grade:', error);
          throw error;
        })
      );
  }
}
