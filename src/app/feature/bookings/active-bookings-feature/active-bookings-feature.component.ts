import {
  Component,
  AfterViewInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- Leaflet types optional
// @ts-ignore - Leaflet types from @types/leaflet when installed
import * as L from 'leaflet';
import 'leaflet.markercluster';

import { PageHeadComponent } from 'src/app/shared/components/page-head/page-head.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { ActiveBookingsService } from './services/active-bookings.service';
import type { ActiveBookingMapItem } from './models/active-bookings.model';

interface MarkerClusterGroupLike {
  addLayer: (layer: L.Layer) => void;
  addTo: (map: L.Map) => this;
  clearLayers: () => void;
}

interface ClusterLike {
  getChildCount: () => number;
}

@Component({
  selector: 'app-active-bookings-feature',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    PageHeadComponent,
    SelectInputComponent,
    InputTextComponent,
    CustomBtnComponent,
  ],
  templateUrl: './active-bookings-feature.component.html',
  styleUrl: './active-bookings-feature.component.css',
})
export class ActiveBookingsFeatureComponent implements AfterViewInit, OnDestroy {
  private readonly activeBookingsService = inject(ActiveBookingsService);
  private map: L.Map | null = null;

  travelDatesValue: string | number = '';
  corporateValue: string | number = '';
  searchByNameValue = '';

  travelDatesOptions: SelectOption[] = [
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'ongoing', label: 'Ongoing' },
  ];

  corporateOptions: SelectOption[] = [
    { value: 'alma', label: 'Alma Travels' },
    { value: 'tech', label: 'TechCorp Global' },
    { value: 'gulf', label: 'Gulf Ventures' },
  ];

  onSearch(): void {
    // Filter logic can be wired when backend is ready
  }

  private clusterGroup: MarkerClusterGroupLike | null = null;

  ngAfterViewInit(): void {
    this.activeBookingsService.getActiveBookings().subscribe((bookings) => {
      this.initMap();
      if (this.map) {
        this.addMarkersToMap(bookings);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.clusterGroup) {
      this.clusterGroup.clearLayers();
      this.clusterGroup = null;
    }
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(): void {
    const container = document.getElementById('active-bookings-map');
    if (!container || this.map) return;

    this.map = L.map(container, {
      zoomControl: true,
      attributionControl: true,
    }).setView([20, 0], 2);

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles © Esri',

        center: [20, 0],
        zoom: 2,
        zoomControl: true,
        attributionControl: false
    }).addTo(this.map);
  }

  private addMarkersToMap(bookings: ActiveBookingMapItem[]): void {
    if (!this.map) return;

    interface ClusterGroupOptions {
      iconCreateFunction?: (c: ClusterLike) => L.DivIcon;
      spiderfyOnMaxZoom?: boolean;
      showCoverageOnHover?: boolean;
      zoomToBoundsOnClick?: boolean;
      maxClusterRadius?: number;
    }
    const LWithCluster = L as unknown as { markerClusterGroup: (o?: ClusterGroupOptions) => MarkerClusterGroupLike };
    this.clusterGroup = LWithCluster.markerClusterGroup({
      iconCreateFunction: (cluster: ClusterLike) => this.createClusterIcon(cluster),
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      maxClusterRadius: 50,
    });

    bookings.forEach((item) => {
      const marker = L.marker([item.lat, item.lng], {
        icon: this.createAvatarIcon(item),
      }).bindPopup(this.createPopupContent(item), {
        className: 'active-booking-popup',
      });
      this.clusterGroup!.addLayer(marker);
    });

    this.clusterGroup.addTo(this.map);
  }

  private createAvatarIcon(item: ActiveBookingMapItem): L.DivIcon {
    return L.divIcon({
      className: 'avatar-marker-wrapper',
      html: `
        <div class="avatar-marker" data-id="${item.id} ">
          <img src="${item.avatar}" alt="${item.travelerName}" style="width:40px;height:40px;object-fit:cover;display:block;border-radius: 50%;" />
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });
  }

  private createClusterIcon(cluster: ClusterLike): L.DivIcon {
    const count = cluster.getChildCount();
    return L.divIcon({
      className: 'cluster-icon-wrapper',
      html: `<div class="cluster-icon">${count}</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  }

  private createPopupContent(item: ActiveBookingMapItem): string {
    const statusClass = item.status === 'ongoing' ? 'status-ongoing' : 'status-upcoming';
    return `
      <div class="active-booking-popup-content">
        <p class="popup-traveler">${item.travelerName}</p>
        <p class="popup-corporate">${item.corporateName}</p>
        <p class="popup-location">${item.city}, ${item.country}</p>
        <p class="popup-dates">${item.startDate} — ${item.endDate}</p>
        <p class="popup-status ${statusClass}">${item.status}</p>
      </div>
    `;
  }
}
