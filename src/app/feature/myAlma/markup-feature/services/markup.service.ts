import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay, map } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import type {
  MarkupConfig,
  MarkupCorporateOption,
  MarkupRow,
  MarkupApiResponse,
  MarkupListParams,
  MarkupTabType,
} from '../models/markup.model';

@Injectable({ providedIn: 'root' })
export class MarkupService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.API_URL}/api/markups`;

  getCorporates(search?: string): Observable<MarkupApiResponse<MarkupCorporateOption[]>> {
    let params = new HttpParams();
    const term = search?.trim();
    if (term) {
      params = params.set('search', term);
    }
    return this.http
      .get<MarkupApiResponse<MarkupCorporateOption[]> | MarkupCorporateOption[]>(
        `${this.baseUrl}/corporates`,
        { params }
      )
      .pipe(
        map((body) => {
          const rows = Array.isArray(body) ? body : (body?.data ?? []);
          const corporates = rows.map((item) => ({
            id: String(item?.id ?? ''),
            name: String(item?.name ?? ''),
          }));
          return { success: true, data: corporates };
        })
      );
  }

  getConfigs(): Observable<MarkupApiResponse<MarkupConfig[]>> {
    return of(this.mockConfigs()).pipe(delay(400));
  }

  getMarkupList(params: MarkupListParams): Observable<MarkupApiResponse<MarkupRow[]>> {
    const type = params.type ?? 'FLIGHT';
    return of(this.mockRowsByType(type)).pipe(delay(300));
  }

  private mockConfigs(): MarkupApiResponse<MarkupConfig[]> {
    return {
      success: true,
      data: [
        { id: '1', name: 'Default Markup' },
        { id: '2', name: 'All-Service Pricing Markup' },
        { id: '3', name: 'Platform-Wide Markup' },
        { id: '4', name: 'Combined Booking Markup' },
        { id: '5', name: 'BlueOrbit Travel Solutions' },
      ],
    };
  }

  private mockRowsByType(type: MarkupTabType): MarkupApiResponse<MarkupRow[]> {
    const rows: MarkupRow[] = (() => {
      switch (type) {
        case 'FLIGHT':
          return [
            { id: '1', tripType: 'Domestic', supplier: 'All', airlines: 'Kuwait Airways', fairClass: 'All', sector: 'JED-DEL', markup: 'SAR 0' },
            { id: '2', tripType: 'International', supplier: 'Amadeus', airlines: 'All', fairClass: 'Economy', sector: 'All', markup: 'SAR 20' },
          ];
        case 'HOTEL':
          return [
            { id: '1', supplier: 'ALL', city: 'Riyadh', sector: 'JED-DEL', markup: 'SAR 0' },
            { id: '2', supplier: 'Amadeus', city: 'All', sector: 'All', markup: 'SAR 20' },
          ];
        case 'CAB':
          return [
            { id: '1', supplier: 'Amadeus', country: 'UK', sector: 'JED-DEL', markup: 'SAR 0' },
            { id: '2', supplier: 'Sabre', country: 'Saudi Arabia', sector: 'All', markup: 'SAR 20' },
          ];
        case 'TRAIN':
          return [
            { id: '1', supplier: 'Rail Europe', country: 'UK', fairClass: 'All', sector: 'All', markup: 'SAR 0' },
            { id: '2', supplier: 'SAR', country: 'Saudi Arabia', fairClass: 'Economy', sector: 'All', markup: 'SAR 20' },
          ];
        case 'CRUISE':
          return [
            { id: '1', supplier: 'Cellular At Sea', duration: '2 Days', roomCategory: 'Interior', sector: 'All', markup: 'SAR 0' },
            { id: '2', supplier: 'Cruise Ports', duration: '4 Days', roomCategory: 'All', sector: 'Miami-Bahamas', markup: 'SAR 20' },
          ];
        case 'HOLIDAYS':
          return [
            { id: '1', supplier: 'Cellular At Sea', duration: '2 Days', roomCategory: 'Interior', sector: 'All', markup: 'SAR 0' },
            { id: '2', supplier: 'Cruise Ports', duration: '4 Days', roomCategory: 'All', sector: 'Miami-Bahamas', markup: 'SAR 20' },
          ];
        case 'INSURANCE':
          return [
            { id: '1', supplier: 'Individual', sector: 'All', markup: 'SAR 0' },
            { id: '2', supplier: 'Family', sector: 'JED-DEL', markup: 'SAR 20' },
          ];
        case 'EXCURSION':
          return [
            { id: '1', city: 'Riyadh', excursionType: 'All Service', duration: '2 Days', sector: 'All', supplier: 'All', markup: 'SAR 20' },
            { id: '2', city: 'All', excursionType: 'Movie', duration: '5 Days', sector: 'JED-DEL', supplier: 'All', markup: 'SAR 20' },
          ];
        case 'VISA':
          return [
            { id: '1', country: 'UK', sector: 'All', supplier: 'All', markup: 'SAR 0' },
            { id: '2', country: 'Saudi Arabia', sector: 'All', supplier: 'All', markup: 'SAR 20' },
          ];
        case 'ESIM':
          return [
            { id: '1', category: 'Local', dataPlan: 'Data + Call Only', sector: 'All', supplier: 'All', markup: 'SAR 20' },
            { id: '2', category: 'Regional', dataPlan: 'Data Only', sector: 'JED-DEL', supplier: 'All', markup: 'SAR 20' },
          ];
        case 'CORPORATE':
        default:
          return [
            { id: '1', supplier: 'All', sector: 'All', markup: 'SAR 0' },
          ];
      }
    })();
    return { success: true, data: rows };
  }
}
