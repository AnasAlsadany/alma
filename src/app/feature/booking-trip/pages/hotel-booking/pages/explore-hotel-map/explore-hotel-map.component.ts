import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  signal,
  inject,
  computed,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

// Third-party
// @ts-ignore - Leaflet types will be available after npm install @types/leaflet
import * as L from 'leaflet';
// import 'leaflet/dist/leaflet.css';

// Internal
import { SearchbarHotelListComponent } from '../hotels-list';
import {
  HotelMainCardListComponent,
  Hotel,
} from '../../../../shared/business/hotel-main-card-list/hotel-main-card-list.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { HOTEL_BOOKING_MOCK } from '../../hotel-booking.mock';

@Component({
  selector: 'app-explore-hotel-map',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    SearchbarHotelListComponent,
    HotelMainCardListComponent,
    InputTextComponent,
  ],
  templateUrl: './explore-hotel-map.component.html',
  styleUrl: './explore-hotel-map.component.css',
})
export class ExploreHotelMapComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  // --- Dependencies ---
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  // --- State Signals ---
  readonly currentPage = signal<number>(1);
  readonly hotels = signal<HotelWithLocation[]>(
    HOTEL_BOOKING_MOCK.mapHotels as unknown as HotelWithLocation[]
  );

  // --- Map State ---
  private map: L.Map | null = null;
  private readonly markers: L.Marker[] = [];
  private readonly markerMap = new Map<number, L.Marker>(); // Map hotel ID to marker
  private highlightedMarker: L.Marker | null = null;

  // --- Constants ---
  readonly itemsPerPage = 10;

  // --- Forms ---
  readonly mapControlsForm = this.fb.group({
    filter: [''],
    search: [''],
  });

  // --- Computed Properties ---
  readonly totalPages = computed(() =>
    Math.ceil(this.hotels().length / this.itemsPerPage)
  );

  readonly hotelsForList = computed<Hotel[]>(() =>
    this.hotels().map((h) => ({
      id: h.id,
      name: h.name,
      location: h.location,
      image: h.image,
      tags: h.tags,
      features: h.features,
      price: h.price,
      starRating: h.starRating,
      userRating: h.userRating,
    }))
  );

  // --- Lifecycle Hooks ---

  ngOnInit(): void {
    // Component initialization
  }

  ngAfterViewInit(): void {
    // Initialize map after view is ready to ensure container exists
    setTimeout(() => {
      this.initMap();
      this.attachHoverListeners();
    }, 300);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  // --- Map Initialization & Logic ---

  private initMap(): void {
    if (!document.getElementById('hotel-map')) {
      setTimeout(() => this.initMap(), 100);
      return;
    }

    // Initialize map centered on Jeddah
    this.map = L.map('hotel-map', {
      zoomControl: true,
      attributionControl: true,
    }).setView([21.4858, 39.1925], 13);

    // Add Stadia Maps tiles
    L.tileLayer(
      'https://tiles.stadiamaps.com/tiles/osm_bright/{z}/{x}/{y}{r}.{ext}',
      {
        minZoom: 0,
        maxZoom: 20,
        attribution:
          '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        ext: 'png',
      }
    ).addTo(this.map);

    this.addMarkers();
    this.fitMapBounds();
  }

  private addMarkers(): void {
    if (!this.map) return;

    this.hotels().forEach((hotel: HotelWithLocation) => {
      const customIcon = this.createCustomIcon(hotel.price);

      const marker = L.marker([hotel.lat, hotel.lng], {
        icon: customIcon,
      })
        .addTo(this.map!)
        .bindPopup(this.createPopupContent(hotel), {
          className: 'hotel-marker-popup',
        });

      this.markers.push(marker);
      this.markerMap.set(hotel.id, marker);
    });
  }

  private createCustomIcon(price: number): L.DivIcon {
    return L.divIcon({
      className: 'custom-marker',
      html: `<div class="marker-price">SAR ${price.toLocaleString()}</div>`,
      iconSize: [120, 40],
      iconAnchor: [60, 40],
      popupAnchor: [0, -40],
    });
  }

  private createPopupContent(hotel: HotelWithLocation): string {
    return `
      <div style="text-align: center; padding: 8px; min-width: 150px;">
        <strong style="font-size: 14px; display: block; margin-bottom: 8px;">${
          hotel.name
        }</strong>
        <span style="color: #16A34A; font-weight: 600; font-size: 16px;">SAR ${hotel.price.toLocaleString()}</span>
      </div>
    `;
  }

  private fitMapBounds(): void {
    if (this.markers.length > 0 && this.map) {
      const group = new L.FeatureGroup(this.markers);
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }

  // --- Event Handlers ---

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  onBookNow(hotelId: number): void {
    console.log('Booking hotel:', hotelId);
  }

  goBack(): void {
    const currentUrl = this.router.url;
    const newUrl = currentUrl.replace('/explore-map', '/list');
    this.router.navigateByUrl(newUrl);
  }

  // --- Hover Interactions ---

  onHotelHover(hotelId: number): void {
    const marker = this.markerMap.get(hotelId);
    if (marker && this.map) {
      this.highlightMarker(marker);
    }
  }

  onHotelLeave(hotelId: number): void {
    const marker = this.markerMap.get(hotelId);
    if (marker) {
      this.unhighlightMarker(marker);
    }
  }

  private highlightMarker(marker: L.Marker): void {
    // Close previously highlighted marker popup
    if (this.highlightedMarker && this.highlightedMarker !== marker) {
      this.highlightedMarker.closePopup();
      const prevElement = this.highlightedMarker.getElement();
      if (prevElement) {
        prevElement.classList.remove('marker-highlighted');
      }
    }

    // Check visibility and pan if needed
    if (this.map) {
      const markerLatLng = marker.getLatLng();
      const bounds = this.map.getBounds();
      if (!bounds.contains(markerLatLng)) {
        this.map.setView(markerLatLng, this.map.getZoom(), {
          animate: true,
          duration: 0.5,
        });
      }
    }

    // Open popup & highlight
    marker.openPopup();
    const markerElement = marker.getElement();
    if (markerElement) {
      markerElement.classList.add('marker-highlighted');
    }

    this.highlightedMarker = marker;
  }

  private unhighlightMarker(marker: L.Marker): void {
    marker.closePopup();
    const markerElement = marker.getElement();
    if (markerElement) {
      markerElement.classList.remove('marker-highlighted');
    }

    if (this.highlightedMarker === marker) {
      this.highlightedMarker = null;
    }
  }

  private attachHoverListeners(): void {
    // Wait for cards to be rendered
    setTimeout(() => {
      const hotelCards = document.querySelectorAll('.list-content .hotel-card');
      const hotels = this.hotelsForList();

      hotelCards.forEach((card, index) => {
        if (index < hotels.length) {
          const hotel = hotels[index];

          card.addEventListener('mouseenter', () => {
            this.onHotelHover(hotel.id);
          });

          card.addEventListener('mouseleave', () => {
            this.onHotelLeave(hotel.id);
          });
        }
      });
    }, 500);
  }
}

// --- Interfaces ---

interface HotelWithLocation extends Hotel {
  lat: number;
  lng: number;
}

// --- Mock Data ---

// const MOCK_HOTELS = HOTEL_BOOKING_MOCK.mapHotels; // Direct assignment is safe as it's readonly

