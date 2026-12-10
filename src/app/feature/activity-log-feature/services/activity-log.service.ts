import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ActivityLogDetailsDto,
  ActivityLogDetailsResponse,
  ActivityLogDetailsView,
  ActivityLogDto,
  ActivityLogFiltersData,
  ActivityLogFiltersResponse,
  ActivityLogRow,
  ActivityLogsData,
  ActivityLogsExportParams,
  ActivityLogsQueryParams,
  ActivityLogsResponse,
} from '../models/activity-log.model';

@Injectable({ providedIn: 'root' })
export class ActivityLogService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.API_URL}/api/activity-logs`;
  private filters$?: Observable<ActivityLogFiltersData>;

  getFilters(): Observable<ActivityLogFiltersData> {
    this.filters$ ??= this.http
      .get<ActivityLogFiltersResponse>(`${this.endpoint}/filters`)
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.message || 'Failed to load activity log filters');
          }
          return response.data;
        }),
        shareReplay({ bufferSize: 1, refCount: true }),
      );

    return this.filters$;
  }

  getLogs(params: ActivityLogsQueryParams): Observable<ActivityLogsData> {
    return this.http
      .get<ActivityLogsResponse>(this.endpoint, {
        params: this.buildParams(params),
      })
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.message || 'Failed to load activity logs');
          }
          return response.data;
        }),
      );
  }

  getLogById(id: number | string): Observable<ActivityLogDetailsDto> {
    return this.http
      .get<ActivityLogDetailsResponse>(`${this.endpoint}/${id}`)
      .pipe(
        map((response) => {
          if (!response.success) {
            throw new Error(response.message || 'Failed to load activity log details');
          }
          return response.data;
        }),
      );
  }

  exportLogs(payload: ActivityLogsExportParams): Observable<HttpResponse<Blob>> {
    return this.http.post(`${this.endpoint}/export`, payload, {
      responseType: 'blob',
      observe: 'response',
    });
  }

  mapToRow(log: ActivityLogDto): ActivityLogRow {
    return {
      id: log.id,
      logId: log.log_id,
      timestamp: log.timestamp,
      corporateName: log.corporate_name,
      userName: log.user_name,
      actionType: log.action_type_label || log.action_type,
      searchKeyword: log.search_keyword,
      resultFound: log.result_found,
      moduleAccessed: log.module_accessed_label || log.module_accessed,
      ipAddress: log.ip_address,
      remarks: log.remarks,
      viewUrl: log.actions?.view ?? '',
    };
  }

  mapToDetailsView(data: ActivityLogDetailsDto): ActivityLogDetailsView {
    const details = data.details;

    return {
      id: data.id,
      title: data.title,
      breadcrumbParent: data.breadcrumb?.parent ?? 'Activity Log',
      breadcrumbCurrent: data.breadcrumb?.current ?? String(data.id),
      logId: details.log_id,
      timestamp: details.timestamp,
      corporateName: details.corporate_name,
      userName: details.user_name,
      actionType: details.action_type,
      searchKeyword: details.search_keyword,
      resultFound: details.result_found,
      moduleAccessed: details.module_accessed,
      ipAddress: details.ip_address,
      remarks: details.remarks,
      sessionPlayback: data.session_playback ?? [],
      screenshotAvailable: data.screenshot?.available ?? false,
      screenshotUrl: data.screenshot?.url ?? null,
      chatAvailable: data.chat?.available ?? false,
      chatUrl: data.chat?.url ?? null,
    };
  }

  private buildParams(query: ActivityLogsQueryParams): HttpParams {
    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return params;
  }
}
