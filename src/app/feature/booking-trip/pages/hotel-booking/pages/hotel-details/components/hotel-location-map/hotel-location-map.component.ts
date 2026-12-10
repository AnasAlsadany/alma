import { Component, AfterViewInit, OnDestroy, OnChanges, SimpleChanges, input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

// @ts-ignore
import * as L from 'leaflet';
import {
  getStadiaTileUrlForTheme,
  STADIA_TILE_LAYER_OPTIONS,
} from 'src/app/shared/utils/stadia-maps.util';
import { ThemeService } from 'src/app/core/services/theme.service';
import { LocationData } from '../../models/hotel-details-view.models';

@Component({
  selector: 'app-hotel-location-map',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <h3 class="section-title">{{ 'HOTEL_DETAILS.LOCATION' | translate }}</h3>
    
    @if (location()) {
      <div class="location-info mb-3">
        <div class="d-flex align-items-center gap-2">
          <i class="fa-solid fa-location-dot text-primary"></i>
          <span class="address-text">{{ location()!.address }}</span>
        </div>
        @if (location()!.distanceToCenter) {
          <div class="distance-badge mt-2">
            <i class="fa-solid fa-road me-1"></i>
            {{ location()!.distanceToCenter }} km from city center
          </div>
        }
      </div>
    }
    
    <div class="map-container">
      <div id="hotel-location-map" class="map"></div>
    </div>
  `,
  styles: [`
    .section-title {
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 16px;
      color: var(--secoundary-text);
    }
    .location-info {
      color: var(--secoundary-text);
    }
    .address-text {
      font-size: 14px;
    }
    .distance-badge {
      display: inline-block;
      background: var(--light-bg, #f3f4f6);
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      color: var(--secoundary-text);
    }
    :host-context(.dark) .distance-badge {
      background: var(--forth-bg);
      color: var(--main-text);
      border: 1px solid var(--main-border);
    }
    .map-container {
      width: 100%;
      height: 264px;
      border-radius: 12px;
      overflow: hidden;
      background: var(--main-bg);
      position: relative;
    }
    .map {
      width: 100%;
      height: 100%;
    }
    ::ng-deep .map .leaflet-container {
      height: 100%;
      width: 100%;
      background: var(--main-bg);
      border-radius: 0;
    }
    ::ng-deep .custom-location-marker {
      background: transparent !important;
      border: none !important;
    }
    /* Light theme marker */
    ::ng-deep .marker-price {
      background: #0F172A;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      text-align: center;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
    }
    /* Dark theme marker */
    :host-context(.dark) ::ng-deep .marker-price {
      background: #1e293b;
      color: #ffffff;
      font-weight: 600;
      border: 2px solid #475569;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.1);
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
    }
    /* Leaflet control styles for dark mode */
    :host-context(.dark) ::ng-deep .map .leaflet-control-zoom a,
    :host-context(.dark) ::ng-deep .map .leaflet-bar a {
      background-color: var(--main-bg);
      color: var(--main-text);
      border-color: var(--main-border);
    }
    :host-context(.dark) ::ng-deep .map .leaflet-control-zoom a:hover,
    :host-context(.dark) ::ng-deep .map .leaflet-bar a:hover {
      background-color: var(--forth-bg);
      color: var(--user-theme-color);
    }
    :host-context(.dark) ::ng-deep .map .leaflet-control-attribution {
      background-color: rgba(0, 0, 0, 0.5);
      color: rgba(255, 255, 255, 0.7);
    }
    :host-context(.dark) ::ng-deep .map .leaflet-control-attribution a {
      color: rgba(255, 255, 255, 0.9);
    }
  `]
})
export class HotelLocationMapComponent implements AfterViewInit, OnDestroy, OnChanges {
  location = input<LocationData | null>(null);

  private readonly themeService = inject(ThemeService);
  private map: L.Map | null = null;
  private tileLayer: L.TileLayer | null = null;
  private marker: L.Marker | null = null;
  private themeObserver: MutationObserver | null = null;
  readonly currentTheme = signal<string>(
    document.body.classList.contains('dark') ? 'dark' : 'light'
  );

  constructor() {
    // Watch for theme changes from service
    this.themeService.theme$.subscribe(() => {
      setTimeout(() => {
        this.handleThemeChange();
      }, 0);
    });

    // Watch for theme changes directly from DOM using MutationObserver
    this.setupThemeObserver();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['location'] && this.map) {
      this.updateMapLocation();
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    if (this.themeObserver) {
      this.themeObserver.disconnect();
      this.themeObserver = null;
    }
  }

  private setupThemeObserver(): void {
    // Watch for class changes on body element
    this.themeObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          this.handleThemeChange();
        }
      });
    });

    // Start observing body for class changes
    this.themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  private handleThemeChange(): void {
    // Get theme directly from DOM
    const actualTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
    const previousTheme = this.currentTheme();
    
    // Only update if theme actually changed
    if (actualTheme !== previousTheme) {
      this.currentTheme.set(actualTheme);
      
      // Update map tile layer immediately
      if (this.map && this.tileLayer) {
        this.updateMapTheme(actualTheme);
      }
    }
  }

  private initMap(): void {
    if (!document.getElementById('hotel-location-map') || this.map) {
      return;
    }

    const loc = this.location();
    const lat = loc?.latitude || 21.4858;
    const lng = loc?.longitude || 39.1925;

    this.map = L.map('hotel-location-map', {
      zoomControl: true,
      attributionControl: true
    }).setView([lat, lng], 15);

    // Add tile layer based on current theme (check directly from DOM)
    const currentTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
    this.currentTheme.set(currentTheme);
    this.tileLayer = this.createTileLayer(currentTheme);
    this.tileLayer.addTo(this.map);

    this.addMarker(lat, lng);

    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);
  }

  private updateMapLocation(): void {
    const loc = this.location();
    if (!loc || !this.map) return;

    const lat = loc.latitude;
    const lng = loc.longitude;

    this.map.setView([lat, lng], 15);

    if (this.marker) {
      this.marker.remove();
    }
    this.addMarker(lat, lng);
  }

  private createTileLayer(theme: string): L.TileLayer {
    return L.tileLayer(getStadiaTileUrlForTheme(theme), STADIA_TILE_LAYER_OPTIONS);
  }

  private updateMapTheme(theme: string): void {
    if (!this.map || !this.tileLayer) return;

    // Remove old tile layer
    this.map.removeLayer(this.tileLayer);

    // Add new tile layer based on theme
    this.tileLayer = this.createTileLayer(theme);
    this.tileLayer.addTo(this.map);
  }

  private addMarker(lat: number, lng: number): void {
    if (!this.map) return;

    const loc = this.location();
    const price = loc?.price || 0;
    const currency = loc?.currency || 'SAR';
    const priceDisplay = price > 0 ? `${currency} ${price.toLocaleString()}` : '';

    this.marker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: 'custom-location-marker',
        html: priceDisplay ? `<div class="marker-price">${priceDisplay}</div>` : `<div class="marker-price">📍</div>`,
        iconSize: [90, 30],
        iconAnchor: [45, 30],
        popupAnchor: [0, -30]
      })
    }).addTo(this.map);
  }
}
