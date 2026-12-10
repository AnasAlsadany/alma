import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../../../../environments/environment';
import { ErrorHandlerService } from '../../../../../../core/services/error-handler.service';
import {
  CruiseItineraryContentSection,
  CruiseItineraryDayDetail,
  CruiseItineraryDayGallery,
  CruiseItineraryDetails,
  CruiseItineraryHighlightCard,
  CruiseItineraryPortLocation,
  CruiseItineraryScheduleDay,
  CruiseItineraryShipFact,
  CruiseItineraryStateroom,
  CruiseItineraryMapData,
  CruiseItineraryMapDay,
  CruiseItineraryMapMarker,
  GetCruiseItineraryParams,
} from '../models/cruise-itinerary.models';

const SHIP_FACT_LABELS: Record<string, string> = {
  built_year: 'Built Year',
  refurbished_date: 'Refurbished Date',
  gross_tonnage: 'Gross Tonnage',
  beam_ft: 'Beam',
  maximum_speed_knots: 'Maximum Speed',
  length_ft: 'Ship Length',
  passenger_capacity: 'Passenger Capacity',
  crew: 'Crew',
  decks: 'Decks',
  elevators: 'Elevators',
  staterooms: 'Staterooms',
  suites: 'Suites',
  solo_cabins: 'Solo Cabins',
  bars_lounges: 'Bars / Lounges',
  pools: 'Pools',
  spa: 'Spa',
  fitness_center: 'Fitness Center',
  mini_golf: 'Mini Golf',
  water_slide: 'Water Slide',
  teen_club: 'Teen Club',
};

@Injectable({
  providedIn: 'root',
})
export class CruiseItineraryService {
  private readonly http = inject(HttpClient);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly baseUrl = `${environment.API_URL}/api/cruise/itineraries`;

  getItineraryMap(itineraryId: number | string): Observable<CruiseItineraryMapData> {
    return this.http
      .get<unknown>(`${this.baseUrl}/${itineraryId}/map`)
      .pipe(
        map((response) => this.transformMapResponse(response, itineraryId)),
        catchError((error) => this.errorHandler.handleError(error, 'cruise-itinerary-map')),
      );
  }

  getItinerary(params: GetCruiseItineraryParams): Observable<CruiseItineraryDetails> {
    let httpParams = new HttpParams();
    if (params.traveler_id != null && params.traveler_id > 0) {
      httpParams = httpParams.set('traveler_id', String(params.traveler_id));
    }

    return this.http
      .get<unknown>(`${this.baseUrl}/${params.itinerary_id}`, { params: httpParams })
      .pipe(
        map((response) => this.transformItineraryResponse(response)),
        catchError((error) => this.errorHandler.handleError(error, 'cruise-itinerary')),
      );
  }

  private transformMapResponse(
    response: unknown,
    itineraryId: number | string,
  ): CruiseItineraryMapData {
    const root = response as Record<string, unknown>;
    const payload = (root?.['data'] ?? root) as Record<string, unknown>;
    const rawDays = Array.isArray(payload['days']) ? payload['days'] : [];

    const days = rawDays.map((entry, index) =>
      this.normalizeMapDayFromApi(entry, index),
    );
    const markers = this.buildMapMarkersFromDays(rawDays);
    const route = this.buildMapRouteFromDays(rawDays);
    const center = this.resolveMapCenterFromPayload(payload, route, markers);

    const embarkDay = days.find((d) => d.status === 'depart');
    const roundTripLocation =
      embarkDay?.location ?? days[0]?.location ?? '';

    const visitingLabel = String(payload['visiting_ports_label'] ?? '').trim();
    const visitingPorts = visitingLabel
      ? [visitingLabel]
      : days
          .filter((d) => d.type === 'port')
          .map((d) => d.location)
          .filter(Boolean);

    return {
      itineraryId: Number(itineraryId) || 0,
      title: String(payload['trip_name'] ?? ''),
      shipName: String(payload['ship_name'] ?? ''),
      roundTripLocation,
      visitingPorts,
      days,
      center,
      markers,
      route,
    };
  }

  private normalizeMapDayFromApi(entry: unknown, index: number): CruiseItineraryMapDay {
    const day = entry as Record<string, unknown>;
    const typeRaw = String(day['type'] ?? '').toLowerCase();

    let status: CruiseItineraryMapDay['status'] = null;
    let type: CruiseItineraryMapDay['type'] = 'port';

    if (typeRaw === 'embarkation') {
      status = 'depart';
      type = 'depart';
    } else if (typeRaw === 'disembarkation') {
      status = 'arrive';
      type = 'arrive';
    }

    const dayNum = Number(day['day'] ?? index + 1);
    const portName = String(day['port_name'] ?? '').trim();
    const city = String(day['city'] ?? '').trim();
    const country = String(day['country'] ?? '').trim();
    const location =
      portName ||
      (city && country ? `${city}, ${country}` : city || country);

    const date = this.formatMapDisplayDate(String(day['date'] ?? ''));
    const arriveTime =
      day['arrive_time'] != null ? String(day['arrive_time']) : '';
    const departTime =
      day['depart_time'] != null ? String(day['depart_time']) : '';

    let time = '';
    if (status === 'depart' && departTime) {
      time = departTime;
    } else if (status === 'arrive' && arriveTime) {
      time = arriveTime;
    } else if (arriveTime && departTime) {
      time = `${arriveTime} - ${departTime}`;
    } else {
      time = arriveTime || departTime;
    }

    return {
      day: dayNum,
      label: `Day ${dayNum}`,
      location,
      date,
      time,
      status,
      type,
    };
  }

  private formatMapDisplayDate(isoDate: string): string {
    if (!isoDate) return '';
    const parsed = new Date(isoDate);
    if (isNaN(parsed.getTime())) return isoDate;

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    return `${dayNames[parsed.getUTCDay()]} ${parsed.getUTCDate()} ${monthNames[parsed.getUTCMonth()]}, ${parsed.getUTCFullYear()}`;
  }

  private buildMapMarkersFromDays(rawDays: unknown[]): CruiseItineraryMapMarker[] {
    const seen = new Set<string>();
    const markers: CruiseItineraryMapMarker[] = [];

    for (const entry of rawDays) {
      const day = entry as Record<string, unknown>;
      const lat = Number(day['lat']);
      const lng = Number(day['lng']);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const key = `${lat},${lng}`;
      if (seen.has(key)) continue;
      seen.add(key);

      markers.push({
        latitude: lat,
        longitude: lng,
        label: String(day['port_name'] ?? day['city'] ?? ''),
        type: String(day['type'] ?? ''),
      });
    }

    return markers;
  }

  private buildMapRouteFromDays(rawDays: unknown[]): [number, number][] {
    return rawDays
      .map((entry) => {
        const day = entry as Record<string, unknown>;
        const lat = Number(day['lat']);
        const lng = Number(day['lng']);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        return [lat, lng] as [number, number];
      })
      .filter((point): point is [number, number] => point != null);
  }

  private resolveMapCenterFromPayload(
    payload: Record<string, unknown>,
    route: [number, number][],
    markers: CruiseItineraryMapMarker[],
  ): [number, number] {
    const lat = Number(payload['lat']);
    const lng = Number(payload['lng']);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return [lat, lng];
    }

    if (route.length) {
      const avgLat = route.reduce((sum, p) => sum + p[0], 0) / route.length;
      const avgLng = route.reduce((sum, p) => sum + p[1], 0) / route.length;
      return [avgLat, avgLng];
    }

    if (markers.length) {
      const avgLat =
        markers.reduce((sum, m) => sum + m.latitude, 0) / markers.length;
      const avgLng =
        markers.reduce((sum, m) => sum + m.longitude, 0) / markers.length;
      return [avgLat, avgLng];
    }

    return [25.2651, 55.2914];
  }

  private transformItineraryResponse(response: unknown): CruiseItineraryDetails {
    const root = response as Record<string, unknown>;
    const payload = (root?.['data'] ?? root) as Record<string, unknown>;
    return this.normalizeItinerary(payload);
  }

  private normalizeItinerary(item: Record<string, unknown>): CruiseItineraryDetails {
    const overview = item['cruise_overview'] as Record<string, unknown> | undefined;
    const shipEntry = this.resolveShipEntry(item['ship']);
    const schedule = this.normalizeOverviewSchedule(overview);
    const visitingPorts = this.buildVisitingPorts(item, schedule);
    const galleryImages = this.collectGalleryImages(overview, shipEntry);
    const images = galleryImages.length ? galleryImages : this.normalizeImages(item);
    const highlightCards = this.normalizeHighlightCards(shipEntry);
    const departurePort = this.normalizePortLocation(item['departure_port']);
    const arrivalPort = this.normalizePortLocation(item['arrival_port']);

    return {
      id: Number(item['id']),
      name: String(item['name'] ?? item['title'] ?? ''),
      shipName: this.resolveShipName(item, shipEntry, overview),
      tripType: String(item['trip_type'] ?? 'one_way').toLowerCase(),
      nights: Number(item['nights'] ?? 0),
      days: item['days'] != null ? Number(item['days']) : undefined,
      price: Number(
        item['base_price_per_person'] ?? item['price'] ?? item['price_from'] ?? 0,
      ),
      currency: String(item['currency'] ?? 'SAR'),
      rating: Number(item['rating'] ?? item['star_rating'] ?? 0),
      reviewCount: Number(item['review_count'] ?? item['user_rating'] ?? 0),
      image: this.resolveHeroImage(overview, images),
      images,
      visitingPorts,
      departureLocation: this.formatPortLabel(item['departure_port']),
      departurePort,
      departureDate: String(item['departure_date'] ?? ''),
      departureTime: String(item['departure_time'] ?? ''),
      arrivalDate: String(item['arrival_date'] ?? ''),
      arrivalTime: String(item['arrival_time'] ?? ''),
      arrivalPort,
      description: String(item['description'] ?? ''),
      isRefundable: !!item['is_refundable'],
      isRecommended: !!(item['is_recommended'] ?? item['isRecommended']),
      cancellationPolicy: String(item['cancellation_policy'] ?? ''),
      overviewTitle: String(overview?.['title'] ?? 'Cruise Overview'),
      defaultDayKey: String(overview?.['default_day_key'] ?? schedule[0]?.key ?? ''),
      schedule,
      shipHighlights: this.normalizeStringList(shipEntry?.['highlights']),
      highlightCards,
      highlightCardsSubtitle: String(
        (shipEntry?.['highlight_cards'] as Record<string, unknown>)?.['subtitle'] ?? '',
      ),
      shipFacts: this.normalizeShipFactsObject(shipEntry?.['facts']),
      staterooms: this.normalizeStaterooms(shipEntry?.['staterooms']),
      galleryImages,
    };
  }

  private normalizePortLocation(port: unknown): CruiseItineraryPortLocation | undefined {
    if (!port || typeof port !== 'object' || Array.isArray(port)) return undefined;
    const p = port as Record<string, unknown>;
    const latitude = p['latitude'];
    const longitude = p['longitude'];
    return {
      name: p['name'] != null ? String(p['name']) : undefined,
      code: p['code'] != null ? String(p['code']) : undefined,
      city: p['city'] != null ? String(p['city']) : undefined,
      country: p['country'] != null ? String(p['country']) : undefined,
      latitude: typeof latitude === 'number' ? latitude : latitude != null ? Number(latitude) : undefined,
      longitude:
        typeof longitude === 'number' ? longitude : longitude != null ? Number(longitude) : undefined,
    };
  }

  private resolveShipEntry(raw: unknown): Record<string, unknown> | undefined {
    if (Array.isArray(raw) && raw.length > 0) {
      return raw[0] as Record<string, unknown>;
    }
    if (raw && typeof raw === 'object') {
      return raw as Record<string, unknown>;
    }
    return undefined;
  }

  private normalizeOverviewSchedule(
    overview?: Record<string, unknown>,
  ): CruiseItineraryScheduleDay[] {
    const days = overview?.['days'];
    if (!Array.isArray(days)) return [];

    return days.map((entry, index) => {
      const day = entry as Record<string, unknown>;
      const sidebar = day['sidebar'] as Record<string, unknown> | undefined;
      const dayNumbers = day['day_numbers'] as number[] | undefined;
      let dayValue: number | string =
        sidebar?.['day_label'] != null ? String(sidebar['day_label']) : '';

      if (dayNumbers?.length === 1) {
        dayValue = dayNumbers[0];
      } else if (dayNumbers && dayNumbers.length > 1) {
        dayValue = `${dayNumbers[0]}-${dayNumbers[dayNumbers.length - 1]}`;
      }

      return {
        key: String(day['key'] ?? `day-${index + 1}`),
        day: dayValue || index + 1,
        date: String(sidebar?.['date_label'] ?? ''),
        location: String(sidebar?.['title'] ?? ''),
        time: String(sidebar?.['subtitle'] ?? ''),
        status: String(day['type'] ?? ''),
        detail: this.normalizeDayDetail(day['detail']),
      };
    });
  }

  private normalizeDayDetail(raw: unknown): CruiseItineraryDayDetail | undefined {
    if (!raw || typeof raw !== 'object') return undefined;
    const detail = raw as Record<string, unknown>;
    const galleryRaw = detail['gallery'] as Record<string, unknown> | undefined;
    const galleryImages = Array.isArray(galleryRaw?.['images'])
      ? (galleryRaw!['images'] as unknown[]).map((img) => String(img))
      : [];

    const gallery: CruiseItineraryDayGallery = {
      featuredImage: galleryRaw?.['featured_image']
        ? String(galleryRaw['featured_image'])
        : undefined,
      images: galleryImages,
    };

    const contentSectionsRaw = detail['content_sections'];
    const contentSections: CruiseItineraryContentSection[] = Array.isArray(contentSectionsRaw)
      ? contentSectionsRaw.map((section) => {
          const s = section as Record<string, unknown>;
          return {
            heading: String(s['heading'] ?? ''),
            items: this.normalizeStringList(s['items']),
          };
        })
      : [];

    return {
      dateLabel: String(detail['date_label'] ?? ''),
      heading: String(detail['heading'] ?? ''),
      statusLine: String(detail['status_line'] ?? ''),
      type: String(detail['type'] ?? ''),
      heroImage: String(detail['hero_image'] ?? gallery.featuredImage ?? ''),
      descriptionParagraphs: this.normalizeStringList(detail['description_paragraphs']),
      tip: detail['tip'] != null ? String(detail['tip']) : null,
      contentSections,
      gallery,
    };
  }

  private buildVisitingPorts(
    item: Record<string, unknown>,
    schedule: CruiseItineraryScheduleDay[],
  ): string[] {
    const ports: string[] = [];

    const dep = this.formatPortLabel(item['departure_port']);
    const arr = this.formatPortLabel(item['arrival_port']);
    if (dep) ports.push(dep);
    if (arr && arr !== dep) ports.push(arr);

    schedule
      .filter((d) => d.status === 'port')
      .forEach((d) => {
        if (d.location) ports.push(d.location);
      });

    return [...new Set(ports)];
  }

  private formatPortLabel(port: unknown): string {
    if (!port) return '';
    if (typeof port === 'string') return port;
    const p = port as Record<string, unknown>;
    const city = String(p['city'] ?? '').trim();
    const country = String(p['country'] ?? '').trim();
    if (city && country) return `${city}, ${country}`;
    return String(p['name'] ?? city ?? country ?? '');
  }

  private resolveShipName(
    item: Record<string, unknown>,
    shipEntry: Record<string, unknown> | undefined,
    overview?: Record<string, unknown>,
  ): string {
    if (item['ship_name']) return String(item['ship_name']);

    const days = overview?.['days'];
    if (Array.isArray(days)) {
      const seaDay = days.find(
        (d) => String((d as Record<string, unknown>)['type'] ?? '') === 'sea',
      ) as Record<string, unknown> | undefined;
      const subtitle = (seaDay?.['sidebar'] as Record<string, unknown>)?.['subtitle'];
      if (subtitle) return String(subtitle);
    }

    return String(shipEntry?.['name'] ?? '');
  }

  private resolveHeroImage(
    overview: Record<string, unknown> | undefined,
    fallbackImages: string[],
  ): string {
    const days = overview?.['days'];
    if (Array.isArray(days)) {
      for (const entry of days) {
        const detail = (entry as Record<string, unknown>)['detail'] as
          | Record<string, unknown>
          | undefined;
        const hero = detail?.['hero_image'];
        if (hero) return String(hero);
        const gallery = detail?.['gallery'] as Record<string, unknown> | undefined;
        const featured = gallery?.['featured_image'];
        if (featured) return String(featured);
      }
    }
    return fallbackImages[0] ?? '';
  }

  private collectGalleryImages(
    overview?: Record<string, unknown>,
    shipEntry?: Record<string, unknown>,
  ): string[] {
    const urls = new Set<string>();
    const days = overview?.['days'];

    if (Array.isArray(days)) {
      for (const entry of days) {
        const detail = (entry as Record<string, unknown>)['detail'] as
          | Record<string, unknown>
          | undefined;
        if (detail?.['hero_image']) urls.add(String(detail['hero_image']));
        const gallery = detail?.['gallery'] as Record<string, unknown> | undefined;
        if (gallery?.['featured_image']) urls.add(String(gallery['featured_image']));
        const images = gallery?.['images'];
        if (Array.isArray(images)) {
          images.forEach((img) => urls.add(String(img)));
        }
      }
    }

    const cards = shipEntry?.['highlight_cards'] as Record<string, unknown> | undefined;
    const items = cards?.['items'];
    if (Array.isArray(items)) {
      items.forEach((item) => {
        const url = (item as Record<string, unknown>)['image_url'];
        if (url) urls.add(String(url));
      });
    }

    return [...urls];
  }

  private normalizeHighlightCards(
    shipEntry?: Record<string, unknown>,
  ): CruiseItineraryHighlightCard[] {
    const cards = shipEntry?.['highlight_cards'] as Record<string, unknown> | undefined;
    const items = cards?.['items'];
    if (!Array.isArray(items)) return [];

    return items.map((item) => {
      const card = item as Record<string, unknown>;
      return {
        title: String(card['title'] ?? ''),
        description: String(card['description'] ?? ''),
        imageUrl: String(card['image_url'] ?? ''),
      };
    });
  }

  private normalizeStaterooms(raw: unknown): CruiseItineraryStateroom[] {
    if (!Array.isArray(raw)) return [];

    return raw.map((room) => {
      const r = room as Record<string, unknown>;
      return {
        id: r['id'] != null ? Number(r['id']) : undefined,
        type: String(r['name'] ?? r['type'] ?? ''),
        categoryType: String(r['category_type'] ?? ''),
        price: Number(r['starts_from'] ?? r['price'] ?? r['price_from'] ?? 0),
        currency: String(r['currency'] ?? 'SAR'),
        image: String(r['image_url'] ?? r['image'] ?? r['thumbnail'] ?? ''),
        features: this.normalizeStringList(r['features'] ?? r['amenities']),
        taxIncluded: !!(r['is_tax_included'] ?? r['tax_included']),
      };
    });
  }

  private normalizeShipFactsObject(raw: unknown): CruiseItineraryShipFact[] {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return this.normalizeShipFactsArray(raw);
    }

    return Object.entries(raw as Record<string, unknown>).map(([key, value]) => ({
      label: SHIP_FACT_LABELS[key] ?? this.humanizeKey(key),
      value: this.formatFactValue(key, value),
    }));
  }

  private normalizeShipFactsArray(raw: unknown): CruiseItineraryShipFact[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((fact) => {
      const f = fact as Record<string, unknown>;
      return {
        label: String(f['label'] ?? f['name'] ?? ''),
        value: String(f['value'] ?? ''),
      };
    });
  }

  private formatFactValue(key: string, value: unknown): string {
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (key.endsWith('_ft')) return `${value} ft`;
    if (key.endsWith('_knots')) return `${value} knots`;
    return String(value ?? '');
  }

  private humanizeKey(key: string): string {
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  private normalizeStringList(raw: unknown): string[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((item) => String(item));
  }

  private normalizeImages(item: Record<string, unknown>): string[] {
    const images = item['images'];
    if (Array.isArray(images)) {
      return images.map((img) =>
        typeof img === 'string' ? img : String((img as Record<string, unknown>)?.['url'] ?? ''),
      );
    }
    const single = item['image'] ?? item['thumbnail'];
    return single ? [String(single)] : [];
  }
}
