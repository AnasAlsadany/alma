import {
  Component,
  input,
  model,
  effect,
  inject,
  signal,
  computed,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { DrawerComponent } from '../../../../../../shared/ui/drawer/drawer.component';
import { CruiseItem } from '../cruises-card-list.component';
import { CruiseItineraryService, type CruiseItineraryMapData } from '../../../../services';
// @ts-ignore
import * as L from 'leaflet';
import { getStadiaTileUrl, STADIA_TILE_LAYER_OPTIONS } from 'src/app/shared/utils/stadia-maps.util';

@Component({
  selector: 'app-cruise-map-drawer',
  standalone: true,
  imports: [CommonModule, TranslateModule, DrawerComponent],
  templateUrl: './cruise-map-drawer.component.html',
  styleUrl: './cruise-map-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseMapDrawerComponent implements OnDestroy {
  private readonly itineraryService = inject(CruiseItineraryService);

  readonly visible = model.required<boolean>();
  readonly cruise = input<CruiseItem | null>(null);

  readonly mapData = signal<CruiseItineraryMapData | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private map: L.Map | null = null;
  private mapLayers: L.Layer[] = [];

  readonly drawerTitle = computed(() => {
    const data = this.mapData();
    if (data?.title) return data.title;
    const c = this.cruise();
    if (!c) return '';
    return `${c.nights} Nights ${c.routeName || c.name}`;
  });

  readonly shipName = computed(
    () => this.mapData()?.shipName ?? this.cruise()?.ship ?? '',
  );

  readonly roundTripLocation = computed(
    () =>
      this.mapData()?.roundTripLocation ?? this.cruise()?.roundTripLocation ?? '',
  );

  readonly visitingPorts = computed(() => {
    const fromApi = this.mapData()?.visitingPorts;
    if (fromApi?.length) return fromApi;
    return this.cruise()?.visitingPorts ?? [];
  });

  readonly itineraryDays = computed(() => this.mapData()?.days ?? []);

  constructor() {
    effect(() => {
      const isVisible = this.visible();
      const cruise = this.cruise();

      if (isVisible && cruise?.id) {
        this.fetchMap(cruise.id);
      } else if (!isVisible) {
        this.resetState();
      }
    });

    effect(() => {
      if (this.visible() && this.mapData() && !this.loading()) {
        setTimeout(() => this.initMap(), 420);
      }
    });
  }

  private fetchMap(itineraryId: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.destroyMap();

    this.itineraryService
      .getItineraryMap(itineraryId)
      .pipe(catchError((err) => of(null)))
      .subscribe((data) => {
        this.loading.set(false);
        if (!data) {
          this.error.set('Failed to load map');
          this.mapData.set(null);
          return;
        }
        this.mapData.set(data);
        this.error.set(null);
      });
  }

  private resetState(): void {
    this.destroyMap();
    this.mapData.set(null);
    this.loading.set(false);
    this.error.set(null);
  }

  private initMap(): void {
    const el = document.getElementById('cruise-map-drawer-leaflet');
    const data = this.mapData();
    if (!el || !data || this.map) return;

    this.map = L.map('cruise-map-drawer-leaflet', {
      zoomControl: true,
      attributionControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer(getStadiaTileUrl('osm_bright'), STADIA_TILE_LAYER_OPTIONS).addTo(this.map);

    this.mapLayers = [];

    const markerPoints: [number, number][] = [];

    if (data.route.length >= 2) {
      const polyline = L.polyline(data.route, {
        color: '#005eb8',
        weight: 3,
        opacity: 0.85,
      }).addTo(this.map);
      this.mapLayers.push(polyline);
      markerPoints.push(...data.route);
    }

    for (const marker of data.markers) {
      const point: [number, number] = [marker.latitude, marker.longitude];
      markerPoints.push(point);
      const layer = L.marker(point, {
        icon: L.divIcon({
          className: 'cruise-ship-marker',
          html: `<i class="fas fa-ship" style="color:#005eb8;font-size:22px;"></i>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
      }).addTo(this.map);
      if (marker.label) {
        layer.bindTooltip(marker.label);
      }
      this.mapLayers.push(layer);
    }

    if (markerPoints.length >= 2) {
      this.map.fitBounds(L.latLngBounds(markerPoints), { padding: [24, 24] });
    } else if (markerPoints.length === 1) {
      this.map.setView(markerPoints[0], 9);
    } else {
      this.map.setView(data.center, 9);
      const layer = L.marker(data.center, {
        icon: L.divIcon({
          className: 'cruise-ship-marker',
          html: `<i class="fas fa-ship" style="color:#005eb8;font-size:22px;"></i>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
      }).addTo(this.map);
      this.mapLayers.push(layer);
    }
  }

  private destroyMap(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
      this.mapLayers = [];
    }
  }

  ngOnDestroy(): void {
    this.destroyMap();
  }
}
