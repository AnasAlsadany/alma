import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

// @ts-ignore - Leaflet types will be available after npm install @types/leaflet
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

@Component({
  selector: 'app-hotel-location-map',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <h3 class="section-title">{{ 'HOTEL_DETAILS.LOCATION' | translate }}</h3>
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
    .map-container {
      width: 100%;
      height: 264px;
      border-radius: 12px;
      overflow: hidden;
      background: #eee;
      position: relative;
    }
    .map {
      width: 100%;
      height: 100%;
    }
    /* Leaflet map styles */
    ::ng-deep .map .leaflet-container {
      height: 100%;
      width: 100%;
      background: #f0f2f5;
      border-radius: 0;
    }
    /* Custom marker styles */
    ::ng-deep .custom-location-marker {
      background: transparent !important;
      border: none !important;
    }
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
    }
  `]
})
export class HotelLocationMapComponent implements AfterViewInit, OnDestroy {
  private map: L.Map | null = null;
  private marker: L.Marker | null = null;

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(): void {
    if (!document.getElementById('hotel-location-map') || this.map) {
      return;
    }

    // Initialize map centered on hotel location (using Jeddah as default)
    this.map = L.map('hotel-location-map', {
      zoomControl: true,
      attributionControl: true
    }).setView([21.4858, 39.1925], 15);

    // Add Stadia Maps tiles
    L.tileLayer('https://tiles.stadiamaps.com/tiles/osm_bright/{z}/{x}/{y}{r}.{ext}', {
      minZoom: 0,
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      ext: 'png'
    }).addTo(this.map);

    // Add marker for hotel location with price
    this.marker = L.marker([21.4858, 39.1925], {
      icon: L.divIcon({
        className: 'custom-location-marker',
        html: `<div class="marker-price">SAR 1,430</div>`,
        iconSize: [90, 30],
        iconAnchor: [45, 30],
        popupAnchor: [0, -30]
      })
    }).addTo(this.map);

    // Invalidate size to ensure proper rendering
    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);
  }
}

