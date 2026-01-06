import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment.development';
import { Observable, BehaviorSubject, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApprovalFlowService {
  private API_BASE_URL = environment.API_URL;
  private APPROVAL_FLOW_URL = `${this.API_BASE_URL}/api/approval-flows`;

  // State management for auto-refresh
  private approvalFlowsSubject = new BehaviorSubject<any[]>([]);
  public approvalFlows$ = this.approvalFlowsSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Get all approval flows
  getApprovalFlows(): Observable<any> {
    return this.http.get<any>(`${this.APPROVAL_FLOW_URL}?is_active=true`).pipe(
      tap((res) => {
        this.approvalFlowsSubject.next(res.data || []);
      })
    );
  }

  // Load approval flows and update state
  loadApprovalFlows(): void {
    this.getApprovalFlows().subscribe();
  }

  // Get approval flow by ID
  getApprovalFlowById(id: number): Observable<any> {
    return this.http.get<any>(`${this.APPROVAL_FLOW_URL}/${id}`);
  }

  // Create approval flow
  createApprovalFlow(approvalFlow: {
    name: string;
    type: string;
    workflow_trigger: string;
    is_default?: boolean;
    is_active?: boolean;
  }): Observable<any> {
    return this.http.post<any>(this.APPROVAL_FLOW_URL, {
      ...approvalFlow,
      is_default: approvalFlow.is_default || false,
      is_active: approvalFlow.is_active !== undefined ? approvalFlow.is_active : true
    }).pipe(
      tap(() => {
        // Refresh list after create
        this.loadApprovalFlows();
      })
    );
  }

  // Update approval flow
  updateApprovalFlow(id: number, approvalFlow: {
    name?: string;
    type?: string;
    workflow_trigger?: string;
    is_default?: boolean;
    is_active?: boolean;
  }): Observable<any> {
    return this.http.put<any>(`${this.APPROVAL_FLOW_URL}/${id}`, approvalFlow).pipe(
      tap(() => {
        // Refresh list after update
        this.loadApprovalFlows();
      })
    );
  }

  // Delete approval flow
  deleteApprovalFlow(id: number): Observable<any> {
    return this.http.delete<any>(`${this.APPROVAL_FLOW_URL}/${id}`).pipe(
      tap(() => {
        // Refresh list after delete
        this.loadApprovalFlows();
      })
    );
  }

  // Assign approval flow to employees/classifications
  assignApprovalFlow(id: number, assignments: {
    type: 'employee' | 'classification';
    ids: number[];
  }[]): Observable<any> {
    return this.http.post<any>(`${this.APPROVAL_FLOW_URL}/${id}/assign`, {
      assignments
    }).pipe(
      tap(() => {
        // Refresh list after assign
        this.loadApprovalFlows();
      })
    );
  }

  // Set approval flow as default
  setDefaultApprovalFlow(id: number): Observable<any> {
    return this.http.put<any>(`${this.APPROVAL_FLOW_URL}/${id}/set-default`, {}).pipe(
      tap(() => {
        // Refresh list after set default
        this.loadApprovalFlows();
      })
    );
  }
}
