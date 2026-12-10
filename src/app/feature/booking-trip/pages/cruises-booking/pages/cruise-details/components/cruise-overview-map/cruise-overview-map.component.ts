import { Component, ChangeDetectionStrategy, input, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
// @ts-ignore
import * as L from 'leaflet';
import { getStadiaTileUrl, STADIA_TILE_LAYER_OPTIONS } from 'src/app/shared/utils/stadia-maps.util';

@Component({
  selector: 'app-cruise-overview-map',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './cruise-overview-map.component.html',
  styleUrl: './cruise-overview-map.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CruiseOverviewMapComponent implements AfterViewInit, OnDestroy {
  // Inputs for flexibility
  center = input<[number, number]>([25.7617, -80.1918]); // Default to Miami
  zoom = input<number>(6);
  
  private map: L.Map | null = null;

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
    const mapContainer = document.getElementById('cruise-overview-map');
    if (!mapContainer || this.map) {
      return;
    }

    this.map = L.map('cruise-overview-map', {
      zoomControl: true,
      attributionControl: true
    }).setView(this.center(), this.zoom());

    L.tileLayer(getStadiaTileUrl('osm_bright'), STADIA_TILE_LAYER_OPTIONS).addTo(this.map);

    // Add marker
    L.marker(this.center(), {
       icon: L.divIcon({
        className: 'custom-location-marker',
        html: `<div class="marker-pin"><i class="fas fa-ship text-primary fa-2x" style="color: #005eb8;"></i></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30]
      })
    }).addTo(this.map);
  }
}
