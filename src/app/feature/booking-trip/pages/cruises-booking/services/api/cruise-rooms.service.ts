import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  CruiseItineraryRoomsData,
  CruiseRoomCategoryType,
  CruiseRoomCategoryTab,
  CruiseRoomItem,
  CruiseRoomPrice,
} from '../models/cruise-rooms.models';

@Injectable({
  providedIn: 'root',
})
export class CruiseRoomsService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/cruise/itineraries`;

  getRooms(
    itineraryId: number | string,
    categoryType: CruiseRoomCategoryType,
    travelerId?: number,
  ): Observable<CruiseItineraryRoomsData> {
    let params = new HttpParams().set('category_type', String(categoryType));
    if (travelerId != null && travelerId > 0) {
      params = params.set('traveler_id', String(travelerId));
    }
    return this.http
      .get<unknown>(`${this.baseUrl}/${itineraryId}/rooms`, { params })
      .pipe(
        map((response) => this.transformRoomsResponse(response)),
        catchError((error) => this.errorHandler.handleError(error, 'cruise-rooms')),
      );
  }

  private transformRoomsResponse(response: unknown): CruiseItineraryRoomsData {
    const root = response as Record<string, unknown>;
    const payload = (root?.['data'] ?? root) as Record<string, unknown>;

    return {
      itineraryId: Number(payload['itinerary_id'] ?? 0),
      shipId: Number(payload['ship_id'] ?? 0),
      selectedCategoryType: String(payload['selected_category_type'] ?? 'interior'),
      categoryTabs: this.normalizeCategoryTabs(payload['category_tabs']),
      recommended: this.normalizeRoomsList(payload['recommended']),
      rooms: this.normalizeRoomsList(payload['rooms']),
    };
  }

  private normalizeCategoryTabs(raw: unknown): CruiseRoomCategoryTab[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((tab) => {
      const t = tab as Record<string, unknown>;
      return {
        categoryType: String(t['category_type'] ?? '') as CruiseRoomCategoryType,
        label: String(t['label'] ?? ''),
        startsFrom: Number(t['starts_from'] ?? 0),
        currency: String(t['currency'] ?? 'SAR'),
        isTaxIncluded: !!t['is_tax_included'],
        roomCount: Number(t['room_count'] ?? 0),
      };
    });
  }

  private normalizeRoomsList(raw: unknown): CruiseRoomItem[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((room) => {
      const r = room as Record<string, unknown>;
      const price = this.normalizePrice(r['price']);
      return {
        id: Number(r['id'] ?? 0),
        categoryType: String(r['category_type'] ?? '') as CruiseRoomCategoryType,
        name: String(r['name'] ?? ''),
        code: r['code'] != null ? String(r['code']) : undefined,
        rating: r['rating'] != null ? Number(r['rating']) : undefined,
        reviewCount: r['review_count'] != null ? Number(r['review_count']) : undefined,
        maxOccupancy: r['max_occupancy'] != null ? Number(r['max_occupancy']) : undefined,
        amenities: Array.isArray(r['amenities']) ? (r['amenities'] as unknown[]).map(String) : [],
        price,
        isRecommended: r['is_recommended'] != null ? !!r['is_recommended'] : undefined,
        availableStateroomsCount:
          r['available_staterooms_count'] != null
            ? Number(r['available_staterooms_count'])
            : undefined,
        detailPath: r['detail_path'] != null ? String(r['detail_path']) : undefined,
        stateroomsPath: r['staterooms_path'] != null ? String(r['staterooms_path']) : undefined,
      };
    });
  }

  private normalizePrice(raw: unknown): CruiseRoomPrice {
    const p = (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}) as Record<
      string,
      unknown
    >;
    return {
      amount: Number(p['amount'] ?? 0),
      currency: String(p['currency'] ?? 'SAR'),
      isTaxIncluded: !!p['is_tax_included'],
      label: p['label'] != null ? String(p['label']) : undefined,
    };
  }
}

