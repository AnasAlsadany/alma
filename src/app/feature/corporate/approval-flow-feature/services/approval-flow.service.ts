import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../environments/environment.development';
import { BehaviorSubject, map, Observable, tap } from 'rxjs';
import {
  ApprovalFlow,
  ApprovalFlowDetail,
  ApprovalFlowPayload,
  ApprovalFlowPickerClassification,
  ApprovalFlowPickerEmployee,
  extractApprovalFlowDetail,
  extractApprovalFlowsList,
  extractPickerItems,
} from '../models/approval-flow.model';

export interface ApprovalFlowPickerParams {
  perPage?: number;
  search?: string;
  excludeAssigned?: boolean;
  exceptFlowId?: number;
  isActive?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ApprovalFlowService {
  private readonly API_BASE_URL = environment.API_URL;
  private readonly APPROVAL_FLOW_URL = `${this.API_BASE_URL}/api/approval-flows`;

  private approvalFlowsSubject = new BehaviorSubject<ApprovalFlow[]>([]);
  public approvalFlows$ = this.approvalFlowsSubject.asObservable();

  constructor(private http: HttpClient) {}

  getApprovalFlows(perPage = 15): Observable<ApprovalFlow[]> {
    const params = new HttpParams()
      .set('per_page', String(perPage))
      .set('is_active', 'true');

    return this.http.get<any>(this.APPROVAL_FLOW_URL, { params }).pipe(
      map((response) => extractApprovalFlowsList(response)),
      tap((flows) => {
        this.approvalFlowsSubject.next(flows);
      })
    );
  }

  loadApprovalFlows(): void {
    this.getApprovalFlows().subscribe();
  }

  getApprovalFlowById(id: number): Observable<ApprovalFlowDetail> {
    return this.http.get<any>(`${this.APPROVAL_FLOW_URL}/${id}`).pipe(
      map((response) => {
        const detail = extractApprovalFlowDetail(response);
        if (!detail) {
          throw new Error('Invalid approval flow response');
        }
        return detail;
      })
    );
  }

  createApprovalFlow(payload: ApprovalFlowPayload): Observable<any> {
    return this.http.post<any>(this.APPROVAL_FLOW_URL, payload).pipe(
      tap(() => this.loadApprovalFlows())
    );
  }

  updateApprovalFlow(id: number, payload: ApprovalFlowPayload): Observable<any> {
    return this.http.put<any>(`${this.APPROVAL_FLOW_URL}/${id}`, payload).pipe(
      tap(() => this.loadApprovalFlows())
    );
  }

  deleteApprovalFlow(id: number): Observable<any> {
    return this.http.delete<any>(`${this.APPROVAL_FLOW_URL}/${id}`).pipe(
      tap(() => this.loadApprovalFlows())
    );
  }

  getEmployeePicker(params: ApprovalFlowPickerParams = {}): Observable<ApprovalFlowPickerEmployee[]> {
    let httpParams = new HttpParams();

    if (params.perPage != null) {
      httpParams = httpParams.set('per_page', String(params.perPage));
    }
    if (params.excludeAssigned) {
      httpParams = httpParams.set('exclude_assigned', 'true');
    }
    if (params.exceptFlowId != null) {
      httpParams = httpParams.set('except_flow_id', String(params.exceptFlowId));
    }
    if (params.search) {
      httpParams = httpParams.set('search', params.search);
    }

    return this.http
      .get<unknown>(`${this.APPROVAL_FLOW_URL}/picker/employees`, { params: httpParams })
      .pipe(map((response) => extractPickerItems<ApprovalFlowPickerEmployee>(response)));
  }

  getClassificationPicker(
    params: ApprovalFlowPickerParams = {}
  ): Observable<ApprovalFlowPickerClassification[]> {
    let httpParams = new HttpParams();

    if (params.perPage != null) {
      httpParams = httpParams.set('per_page', String(params.perPage));
    }
    if (params.search != null) {
      httpParams = httpParams.set('search', params.search);
    }
    if (params.isActive != null) {
      httpParams = httpParams.set('is_active', String(params.isActive));
    }
    if (params.excludeAssigned) {
      httpParams = httpParams.set('exclude_assigned', 'true');
    }
    if (params.exceptFlowId != null) {
      httpParams = httpParams.set('except_flow_id', String(params.exceptFlowId));
    }

    return this.http
      .get<unknown>(`${this.APPROVAL_FLOW_URL}/picker/classifications`, { params: httpParams })
      .pipe(map((response) => extractPickerItems<ApprovalFlowPickerClassification>(response)));
  }
}
