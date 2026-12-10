import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from 'src/environments/environment';

import {
  AnnouncementApiResponse,
  AnnouncementDto,
  AnnouncementFilters,
  AnnouncementListMeta,
  AnnouncementListParams,
  AnnouncementMeta,
  mapAnnouncementDto,
} from '../../models/announcement-api.model';
import { Announcement } from '../../models/announcement.model';

@Injectable({
  providedIn: 'root',
})
export class AnnouncementApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/announcements`;

  getMeta(): Observable<AnnouncementMeta> {
    return this.http
      .get<AnnouncementApiResponse<AnnouncementMeta>>(`${this.baseUrl}/meta`)
      .pipe(map((res) => this.unwrap(res)));
  }

  getFilters(): Observable<AnnouncementFilters> {
    return this.http
      .get<AnnouncementApiResponse<AnnouncementFilters>>(
        `${this.baseUrl}/filters`,
      )
      .pipe(map((res) => this.unwrap(res)));
  }

  getAnnouncements(
    listParams: AnnouncementListParams = {},
  ): Observable<{ items: Announcement[]; meta: AnnouncementListMeta }> {
    let params = new HttpParams();
    Object.entries(listParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http
      .get<AnnouncementApiResponse<AnnouncementDto[]>>(this.baseUrl, {
        params,
      })
      .pipe(
        map((res) => {
          if (!res.success) {
            throw new Error(res.message || 'Failed to load announcements');
          }
          const rows = Array.isArray(res.data) ? res.data : [];
          return {
            items: rows.map(mapAnnouncementDto),
            meta: res.meta ?? {
              current_page: 1,
              last_page: 1,
              per_page: listParams.per_page ?? 15,
              total: rows.length,
              from: rows.length ? 1 : 0,
              to: rows.length,
            },
          };
        }),
      );
  }

  getAnnouncementById(id: string | number): Observable<Announcement> {
    return this.http
      .get<AnnouncementApiResponse<AnnouncementDto>>(
        `${this.baseUrl}/${encodeURIComponent(String(id))}`,
      )
      .pipe(map((res) => mapAnnouncementDto(this.unwrap(res))));
  }

  create(formData: FormData): Observable<Announcement> {
    return this.http
      .post<AnnouncementApiResponse<AnnouncementDto>>(this.baseUrl, formData)
      .pipe(map((res) => mapAnnouncementDto(this.unwrap(res))));
  }

  update(id: string | number, formData: FormData): Observable<Announcement> {
    return this.http
      .post<AnnouncementApiResponse<AnnouncementDto>>(
        `${this.baseUrl}/${encodeURIComponent(String(id))}`,
        formData,
      )
      .pipe(map((res) => mapAnnouncementDto(this.unwrap(res))));
  }

  delete(id: string | number): Observable<void> {
    return this.http
      .delete<AnnouncementApiResponse<null>>(
        `${this.baseUrl}/${encodeURIComponent(String(id))}`,
      )
      .pipe(
        map((res) => {
          if (!res.success) {
            throw new Error(res.message || 'Failed to delete announcement');
          }
        }),
      );
  }

  markAsRead(id: string | number): Observable<void> {
    return this.http
      .post<AnnouncementApiResponse<null>>(
        `${this.baseUrl}/${encodeURIComponent(String(id))}/read`,
        {},
      )
      .pipe(
        map((res) => {
          if (!res.success) {
            throw new Error(res.message || 'Failed to mark as read');
          }
        }),
      );
  }

  private unwrap<T>(res: AnnouncementApiResponse<T>): T {
    if (!res.success || res.data === undefined) {
      throw new Error(res.message || 'Unexpected API response');
    }
    return res.data;
  }
}
