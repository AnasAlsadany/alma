import {
  Component,
  OnDestroy,
  OnInit,
  AfterViewInit,
  signal,
  inject,
  computed,
  effect,
  untracked,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

// @ts-ignore - Leaflet types
import * as L from 'leaflet';
import { getStadiaTileUrl, STADIA_TILE_LAYER_OPTIONS } from 'src/app/shared/utils/stadia-maps.util';

import { SearchbarExcursionListComponent } from '../searchbar-excursion-list/searchbar-excursion-list.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import {
  ExcursionCardListComponent,
  Excursion,
} from '../excursion-card-list/excursion-card-list.component';
import { ExcursionSearchFacade } from '../../state/excursion-search.facade';
import { ExcursionBookingStore } from '../../state/excursion-booking.store';
import { RoutingUtil } from 'src/app/feature/booking-trip/utils/routing.util';
import type { ExcursionActivityMap } from '../../data-access/models/excursion-search.model';

/** Excursion with coordinates for map markers */
interface ExcursionWithLocation extends Excursion {
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-explore-excursion-map',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    SearchbarExcursionListComponent,
    InputTextComponent,
    ExcursionCardListComponent,
  ],
  templateUrl: './explore-excursion-map.component.html',
  styleUrl: './explore-excursion-map.component.css',
})
export class ExploreExcursionMapComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly searchFacade = inject(ExcursionSearchFacade);
  private readonly bookingStore = inject(ExcursionBookingStore);
  private readonly routingUtil = inject(RoutingUtil);

  readonly currentPage = signal<number>(1);
  readonly excursions = signal<ExcursionWithLocation[]>([]);

  private map: L.Map | null = null;
  private readonly markers: L.Marker[] = [];
  private readonly markerMap = new Map<number, L.Marker>();
  private highlightedMarker: L.Marker | null = null;

  readonly itemsPerPage = 10;

  readonly mapControlsForm = this.fb.group({
    filter: [''],
    search: [''],
  });

  readonly totalPages = computed(() =>
    Math.ceil(this.excursions().length / this.itemsPerPage)
  );

  readonly excursionsForList = computed<Excursion[]>(() =>
    this.excursions().map(({ lat: _lat, lng: _lng, ...excursion }) => excursion)
  );

  constructor() {
    effect(() => {
      const ids = this.searchFacade.activityIds();
      untracked(() => {
        if (ids.length) {
          this.searchFacade.prefetchActivityMaps(ids);
        }
      });
    });

    effect(() => {
      const results = this.searchFacade.results();
      const maps = this.searchFacade.activityMaps();
      const pins = this.searchFacade.mapPins();
      untracked(() => {
        const pinById = new Map(pins.map((pin) => [pin.activity_id, pin]));
        this.excursions.set(
          results
            .map((item) =>
              toExcursionWithLocation(item, maps[item.id] ?? null, pinById.get(item.id)),
            )
            .filter((item): item is ExcursionWithLocation => item != null),
        );
        this.refreshMarkers();
        this.attachHoverListeners();
      });
    });
  }

  ngOnInit(): void {
    if (this.searchFacade.activityIds().length) {
      return;
    }
    const criteria = this.searchFacade.criteria();
    if (criteria) {
      this.searchFacade.search(criteria);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initMap(), 300);
  }

  ngOnDestroy(): void {
    this.clearMarkers();
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  onSelectExcursion(excursionId: number): void {
    this.bookingStore.hydrateForActivity(excursionId, 'dining');
    const pathWithoutQuery = this.router.url.split('?')[0];
    const base = pathWithoutQuery.replace(/\/explore-map\/?.*$/, '');
    void this.router.navigate([base, 'details', excursionId]);
  }

  goBack(): void {
    void this.routingUtil.navigate('excursions/list/dining');
  }

  onExcursionHover(excursionId: number): void {
    const marker = this.markerMap.get(excursionId);
    if (marker && this.map) {
      this.highlightMarker(marker);
    }
  }

  onExcursionLeave(excursionId: number): void {
    const marker = this.markerMap.get(excursionId);
    if (marker) {
      this.unhighlightMarker(marker);
    }
  }

  private initMap(): void {
    const container = document.getElementById('excursion-map');
    if (!container) {
      setTimeout(() => this.initMap(), 100);
      return;
    }

    this.map = L.map('excursion-map', {
      zoomControl: true,
      attributionControl: true,
    }).setView([25.1124, 55.139], 12);

    L.tileLayer(getStadiaTileUrl('osm_bright'), STADIA_TILE_LAYER_OPTIONS).addTo(this.map);
    this.refreshMarkers();
  }

  private refreshMarkers(): void {
    if (!this.map) {
      return;
    }
    this.clearMarkers();
    this.excursions().forEach((excursion) => {
      const marker = L.marker([excursion.lat, excursion.lng], {
        icon: this.createCustomIcon(excursion.price),
      })
        .addTo(this.map!)
        .bindPopup(this.createPopupContent(excursion), {
          className: 'excursion-marker-popup',
        });
      this.markers.push(marker);
      this.markerMap.set(excursion.id, marker);
    });
    this.fitMapBounds();
  }

  private clearMarkers(): void {
    this.markers.forEach((marker) => marker.remove());
    this.markers.length = 0;
    this.markerMap.clear();
    this.highlightedMarker = null;
  }

  private createCustomIcon(price: number): L.DivIcon {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div class="marker-price">SAR ${price.toLocaleString()}</div>`,
      iconSize: [120, 48],
      iconAnchor: [60, 48],
      popupAnchor: [0, -48],
    });
  }

  private createPopupContent(excursion: ExcursionWithLocation): string {
    return `
      <div style="text-align: center; padding: 2px; min-width: 140px;">
        <strong style="font-size: 14px; display: block; margin-bottom: 8px;">${excursion.name}</strong>
        <span style="color: #16A34A; font-weight: 500; font-size: 14px;">SAR ${excursion.price.toLocaleString()}</span>
      </div>
    `;
  }

  private fitMapBounds(): void {
    if (this.markers.length > 0 && this.map) {
      const group = new L.FeatureGroup(this.markers);
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }

  private highlightMarker(marker: L.Marker): void {
    if (this.highlightedMarker && this.highlightedMarker !== marker) {
      this.highlightedMarker.closePopup();
      const prevEl = this.highlightedMarker.getElement();
      if (prevEl) prevEl.classList.remove('marker-highlighted');
    }

    if (this.map) {
      const latLng = marker.getLatLng();
      const bounds = this.map.getBounds();
      if (!bounds.contains(latLng)) {
        this.map.setView(latLng, this.map.getZoom(), {
          animate: true,
          duration: 0.5,
        });
      }
    }

    marker.openPopup();
    const el = marker.getElement();
    if (el) el.classList.add('marker-highlighted');
    this.highlightedMarker = marker;
  }

  private unhighlightMarker(marker: L.Marker): void {
    marker.closePopup();
    const el = marker.getElement();
    if (el) el.classList.remove('marker-highlighted');
    if (this.highlightedMarker === marker) this.highlightedMarker = null;
  }

  private attachHoverListeners(): void {
    setTimeout(() => {
      const cards = document.querySelectorAll('.list-content .excursion-card');
      const list = this.excursionsForList();

      cards.forEach((card, index) => {
        if (index < list.length) {
          const excursion = list[index];
          card.addEventListener('mouseenter', () =>
            this.onExcursionHover(excursion.id)
          );
          card.addEventListener('mouseleave', () =>
            this.onExcursionLeave(excursion.id)
          );
        }
      });
    }, 500);
  }
}

function toExcursionWithLocation(
  item: Excursion,
  mapData: ExcursionActivityMap | null,
  pin?: { lat: number; lng: number },
): ExcursionWithLocation | null {
  const lat = mapData?.lat || pin?.lat;
  const lng = mapData?.lng || pin?.lng;
  if (lat == null || lng == null || (!lat && !lng)) {
    return null;
  }
  return {
    ...item,
    name: mapData?.title || item.name,
    location: mapData?.address || item.location,
    lat,
    lng,
  };
}
