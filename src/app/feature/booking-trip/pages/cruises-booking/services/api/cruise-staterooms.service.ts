import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  CruiseStateroomsData,
  CruiseStateroomDeck,
  CruiseStateroomDeckLayout,
  CruiseStateroomGridCell,
  CruiseStateroomLegendItem,
  CruiseRoomProductSummary,
  CruiseRoomCategoryDetails,
} from '../models/cruise-staterooms.models';

@Injectable({
  providedIn: 'root',
})
export class CruiseStateroomsService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/cruise/rooms`;

  getStaterooms(
    roomId: number | string,
    deckId?: number | string,
    travelerId?: number,
  ): Observable<CruiseStateroomsData> {
    let params = new HttpParams();
    if (deckId != null && String(deckId).trim() !== '') {
      params = params.set('deck_id', String(deckId));
    }
    if (travelerId != null && travelerId > 0) {
      params = params.set('traveler_id', String(travelerId));
    }
    return this.http
      .get<unknown>(`${this.baseUrl}/${roomId}/staterooms`, { params })
      .pipe(
        map((response) => this.transformResponse(response)),
        catchError((error) => this.errorHandler.handleError(error, 'cruise-staterooms')),
      );
  }

  private transformResponse(response: unknown): CruiseStateroomsData {
    const root = response as Record<string, unknown>;
    const payload = (root?.['data'] ?? root) as Record<string, unknown>;

    return {
      roomProduct: this.normalizeRoomProduct(payload['room_product']),
      selectedDeckId: Number(payload['selected_deck_id'] ?? 0),
      legend: this.normalizeLegend(payload['legend']),
      decks: this.normalizeDecks(payload['decks']),
      deckLayout: this.normalizeDeckLayout(payload['deck_layout']),
      category: this.normalizeCategory(payload['category']),
      staterooms: this.normalizeCells(payload['staterooms']),
    };
  }

  private normalizeRoomProduct(raw: unknown): CruiseRoomProductSummary {
    const p = (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}) as Record<
      string,
      unknown
    >;
    const price = p['price'] as Record<string, unknown> | undefined;
    return {
      id: Number(p['id'] ?? 0),
      name: String(p['name'] ?? ''),
      categoryType: String(p['category_type'] ?? ''),
      price: price
        ? {
            amount: Number(price['amount'] ?? 0),
            currency: String(price['currency'] ?? 'SAR'),
            isTaxIncluded: !!price['is_tax_included'],
            label: price['label'] != null ? String(price['label']) : undefined,
          }
        : undefined,
      detailPath: p['detail_path'] != null ? String(p['detail_path']) : undefined,
      policy: p['policy'] ?? undefined,
      is_in_policy:
        typeof p['is_in_policy'] === 'boolean'
          ? p['is_in_policy']
          : typeof p['in_policy'] === 'boolean'
            ? p['in_policy']
            : undefined,
    };
  }

  private normalizeLegend(raw: unknown): CruiseStateroomLegendItem[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((item) => {
      const i = item as Record<string, unknown>;
      return {
        code: String(i['code'] ?? ''),
        label: String(i['label'] ?? ''),
        color: String(i['color'] ?? ''),
      };
    });
  }

  private normalizeDecks(raw: unknown): CruiseStateroomDeck[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((d) => {
      const deck = d as Record<string, unknown>;
      return {
        id: Number(deck['id'] ?? 0),
        deckNumber: Number(deck['deck_number'] ?? 0),
        deckName: String(deck['deck_name'] ?? ''),
        label: String(deck['label'] ?? deck['deck_name'] ?? ''),
        layoutImageUrl: deck['layout_image_url'] != null ? String(deck['layout_image_url']) : undefined,
        displayOrder: deck['display_order'] != null ? Number(deck['display_order']) : undefined,
        availableStateroomsCount:
          deck['available_staterooms_count'] != null
            ? Number(deck['available_staterooms_count'])
            : undefined,
        hasAvailableStaterooms:
          deck['has_available_staterooms'] != null ? !!deck['has_available_staterooms'] : undefined,
      };
    });
  }

  private normalizeDeckLayout(raw: unknown): CruiseStateroomDeckLayout | null {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const layout = raw as Record<string, unknown>;

    const rows = layout['rows'];
    const cells: CruiseStateroomGridCell[] = [];
    if (Array.isArray(rows)) {
      rows.forEach((r) => {
        const row = r as Record<string, unknown>;
        const rowCells = row['cells'];
        if (Array.isArray(rowCells)) {
          rowCells.forEach((c) => cells.push(this.normalizeCell(c)));
        }
      });
    }

    return {
      deckId: Number(layout['deck_id'] ?? 0),
      deckNumber: Number(layout['deck_number'] ?? 0),
      deckName: String(layout['deck_name'] ?? ''),
      label: String(layout['label'] ?? ''),
      cells,
    };
  }

  private normalizeCategory(raw: unknown): CruiseRoomCategoryDetails | undefined {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
    const c = raw as Record<string, unknown>;
    return {
      id: Number(c['id'] ?? 0),
      categoryType: String(c['category_type'] ?? ''),
      name: String(c['name'] ?? ''),
      description: c['description'] != null ? String(c['description']) : undefined,
      features: Array.isArray(c['features']) ? (c['features'] as unknown[]).map(String) : undefined,
      rating: c['rating'] != null ? Number(c['rating']) : undefined,
      reviewCount: c['review_count'] != null ? Number(c['review_count']) : undefined,
      basePricePerPerson:
        c['base_price_per_person'] != null ? Number(c['base_price_per_person']) : undefined,
    };
  }

  private normalizeCells(raw: unknown): CruiseStateroomGridCell[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((c) => this.normalizeCell(c));
  }

  private normalizeCell(raw: unknown): CruiseStateroomGridCell {
    const c = (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}) as Record<
      string,
      unknown
    >;
    return {
      id: Number(c['id'] ?? 0),
      stateroomNumber: String(c['stateroom_number'] ?? ''),
      position: String(c['position'] ?? ''),
      deckId: Number(c['deck_id'] ?? 0),
      deckNumber: Number(c['deck_number'] ?? 0),
      legendCode: String(c['legend_code'] ?? ''),
      color: c['color'] != null ? String(c['color']) : undefined,
      status: String(c['status'] ?? ''),
      isSelectable: !!c['is_selectable'],
      isAvailable: !!c['is_available'],
      pricePerPerson: c['price_per_person'] != null ? Number(c['price_per_person']) : undefined,
    };
  }
}
