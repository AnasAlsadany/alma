import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  signal,
  inject,
  computed,
  effect,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

// @ts-ignore
import * as L from 'leaflet';

import {
  getStadiaTileUrlForTheme,
  STADIA_TILE_LAYER_OPTIONS,
} from 'src/app/shared/utils/stadia-maps.util';
import { SearchbarHotelListComponent } from '../searchbar-hotel-list/searchbar-hotel-list.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { HotelCardListComponent } from "../../../../components/hotel-card-list/hotel-card-list.component";
import { Hotel } from '../../../../services/models/hotel-search.models';
import { HotelSearchFacade, HotelSearchStore, HotelFiltersStore, SearchHotels } from '../../../../services';
import { ThemeService } from 'src/app/core/services/theme.service';

interface HotelWithLocation extends Hotel {
  lat: number;
  lng: number;
}

@Component({
  selector: 'app-explore-hotel-map',
  standalone: true,
  imports: [
    TranslateModule,
    ReactiveFormsModule,
    SearchbarHotelListComponent,
    InputTextComponent,
    HotelCardListComponent
],
  templateUrl: './explore-hotel-map.component.html',
  styleUrl: './explore-hotel-map.component.css',
})
export class ExploreHotelMapComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly searchFacade = inject(HotelSearchFacade);
  private readonly hotelSearchStore = inject(HotelSearchStore);
  private readonly filtersStore = inject(HotelFiltersStore);
  private readonly themeService = inject(ThemeService);

  readonly hotels = this.searchFacade.hotels;
  readonly loading = this.searchFacade.loading;
  readonly error = this.searchFacade.error;
  readonly pagination = this.searchFacade.pagination;
  readonly searchStatus = this.searchFacade.searchStatus;
  readonly hasResults = this.searchFacade.hasResults;

  readonly currentPage = computed(() =>
    this.pagination()?.currentPage || 1
  );

  readonly totalPages = computed(() =>
    this.pagination()?.totalPages || 1
  );

  readonly itemsPerPage = computed(() =>
    this.pagination()?.itemsPerPage || 10
  );

  // Hotels with location for map markers
  readonly hotelsWithLocation = computed<HotelWithLocation[]>(() => {
    const hotelsData = this.hotels();
    return hotelsData
      .filter((h: Hotel): h is Hotel => {
        const lat = h.latitude;
        const lng = h.longitude;
        // Check if coordinates exist and are valid numbers
        return lat != null && lng != null && 
               !isNaN(Number(lat)) && !isNaN(Number(lng));
      })
      .map((h: Hotel): HotelWithLocation => ({
        ...h,
        lat: Number(h.latitude!),
        lng: Number(h.longitude!)
      }));
  });

  private map: L.Map | null = null;
  private tileLayer: L.TileLayer | null = null;
  private readonly markers: L.Marker[] = [];
  private readonly markerMap = new Map<number, L.Marker>(); 
  private highlightedMarker: L.Marker | null = null;
  private mapInitialized = false;
  private themeObserver: MutationObserver | null = null;
  
  // Initialize theme from DOM to ensure it's current
  readonly currentTheme = signal<string>(
    document.body.classList.contains('dark') ? 'dark' : 'light'
  );

  readonly mapControlsForm = this.fb.group({
    filter: [''],
    search: [''],
  });

  constructor() {
    // Watch for changes in search criteria and filters, then trigger search
    effect(() => {
      const criteria = this.hotelSearchStore.searchCriteria();
      const filters = this.filtersStore.activeFilters();
      
      if (this.hotelSearchStore.hasValidSearch()) {
        const searchParams: SearchHotels = {
          ...criteria,
          ...filters
        };
        this.searchFacade.searchImmediate(searchParams);
      }
    });

    // Watch for hotels changes and update map markers
    effect(() => {
      const hotels = this.hotelsWithLocation();
      
      if (this.mapInitialized) {
        if (hotels.length > 0) {
          this.updateMarkers();
        } else {
          // Clear markers if no hotels with location
          this.clearMarkers();
        }
      }
    });

    // Watch for theme changes from service
    this.themeService.theme$.subscribe(() => {
      // Use setTimeout to ensure DOM is updated
      setTimeout(() => {
        this.handleThemeChange();
      }, 0);
    });

    // Watch for theme changes directly from DOM using MutationObserver
    this.setupThemeObserver();
  }

  ngOnInit(): void {
    // Initial search will be triggered by the effect in constructor
    // But we can also trigger it here if needed
  }

  ngAfterViewInit(): void {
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
      if (this.mapInitialized && this.map && this.tileLayer) {
        this.updateMapTheme(actualTheme);
        // Update all popups when theme changes
        this.updateAllPopups();
      }
    }
  }

  private initMap(): void {
    if (!document.getElementById('hotel-map')) {
      setTimeout(() => this.initMap(), 100);
      return;
    }

    // Determine initial center from hotels or use default
    const hotels = this.hotelsWithLocation();
    let initialCenter: [number, number] = [21.4858, 39.1925];
    let initialZoom = 13;

    if (hotels.length > 0) {
      const firstHotel = hotels[0];
      initialCenter = [firstHotel.lat, firstHotel.lng];
    }

    this.map = L.map('hotel-map', {
      zoomControl: true,
      attributionControl: true,
    }).setView(initialCenter, initialZoom);

    // Add tile layer based on current theme (check directly from DOM/service)
    const currentTheme = document.body.classList.contains('dark') ? 'dark' : 'light';
    this.currentTheme.set(currentTheme);
    this.tileLayer = this.createTileLayer(currentTheme);
    this.tileLayer.addTo(this.map);

    this.mapInitialized = true;
    
    // Wait for map to be fully ready, then add markers
    setTimeout(() => {
      if (!this.map) return;
      
      const hotels = this.hotelsWithLocation();
      if (hotels.length > 0) {
        this.addMarkers();
        
        // Fit bounds after markers are added
        setTimeout(() => {
          if (this.markers.length > 0) {
            this.fitMapBounds();
          }
        }, 200);
      }
    }, 300);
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

  private addMarkers(): void {
    if (!this.map) return;

    const hotels = this.hotelsWithLocation();
    if (hotels.length === 0) return;

    hotels.forEach((hotel: HotelWithLocation) => {
      // Skip if marker already exists
      if (this.markerMap.has(hotel.id)) return;

      try {
        const customIcon = this.createCustomIcon(hotel);

        const marker = L.marker([hotel.lat, hotel.lng], {
          icon: customIcon,
        })
          .addTo(this.map!)
          .bindPopup(this.createPopupContent(hotel), {
            className: 'hotel-marker-popup',
          });

        // Add hover and click events to marker
        marker.on('mouseover', () => {
          this.onHotelHover(hotel.id);
        });

        marker.on('mouseout', () => {
          this.onHotelLeave(hotel.id);
        });

        marker.on('click', () => {
          this.onHotelClick(hotel.id);
        });

        this.markers.push(marker);
        this.markerMap.set(hotel.id, marker);
      } catch (error) {
      }
    });
  }

  private clearMarkers(): void {
    if (!this.map) return;
    
    this.markers.forEach(marker => {
      this.map!.removeLayer(marker);
    });
    this.markers.length = 0;
    this.markerMap.clear();
  }

  private updateMarkers(): void {
    if (!this.map) return;

    const hotels = this.hotelsWithLocation();
    
    // Remove old markers that are no longer in the hotels list
    const currentHotelIds = new Set(hotels.map(h => h.id));
    const markersToRemove: L.Marker[] = [];

    this.markerMap.forEach((marker, hotelId) => {
      if (!currentHotelIds.has(hotelId)) {
        markersToRemove.push(marker);
        this.map!.removeLayer(marker);
        this.markerMap.delete(hotelId);
      }
    });

    // Remove from markers array
    markersToRemove.forEach(marker => {
      const index = this.markers.indexOf(marker);
      if (index > -1) {
        this.markers.splice(index, 1);
      }
    });

    // Add new markers
    this.addMarkers();
    
    // Fit bounds if we have markers
    if (this.markers.length > 0) {
      this.fitMapBounds();
    }
  }

  private getFormattedPrice(hotel: Hotel): string {
    if (hotel.price_range && 
        hotel.price_range.min != null && 
        hotel.price_range.max != null &&
        hotel.price_range.min > 0 && 
        hotel.price_range.max > 0) {
      const { min, max, currency } = hotel.price_range;
      return `${min} - ${max} ${currency}`;
    }
    
    const currency = hotel.currency || 'SAR';
    const price = hotel.price || 0;
    return `${price.toLocaleString()} ${currency}`;
  }

  private createCustomIcon(hotel: HotelWithLocation): L.DivIcon {
    const priceStr = this.getFormattedPrice(hotel);
    return L.divIcon({
      className: 'custom-marker',
      html: `<div class="marker-price">${priceStr}</div>`,
      iconSize: [120, 48],
      iconAnchor: [60, 48],
      popupAnchor: [0, -48],
    });
  }

  private createPopupContent(hotel: HotelWithLocation): string {
    const priceStr = this.getFormattedPrice(hotel);
    // Check theme directly from DOM to ensure it's current
    const isDark = document.body.classList.contains('dark');
    // Light Mode: black text, Dark Mode: white text
    const textColor = isDark ? '#ffffff' : '#000000';
    const priceColor = '#16A34A';
    
    return `
      <div style="text-align: center; padding: 2px; min-width: 140px;">
        <strong style="font-size: 14px; display: block; margin-bottom: 8px; color: ${textColor} !important; font-weight: 600; text-shadow: ${isDark ? '0 1px 2px rgba(0,0,0,0.8)' : 'none'};">${
          hotel.name
        }</strong>
        <span style="color: ${priceColor}; font-weight: 600; font-size: 14px; text-shadow: ${isDark ? '0 1px 2px rgba(0,0,0,0.5)' : 'none'};">${priceStr}</span>
      </div>
    `;
  }

  private updateAllPopups(): void {
    if (!this.map) return;
    
    // Update all marker popups with new theme
    this.markerMap.forEach((marker, hotelId) => {
      const hotels = this.hotelsWithLocation();
      const hotel = hotels.find(h => h.id === hotelId);
      if (hotel) {
        marker.setPopupContent(this.createPopupContent(hotel));
      }
    });
  }

  private fitMapBounds(): void {
    if (this.markers.length > 0 && this.map) {
      try {
        const group = new L.FeatureGroup(this.markers);
        this.map.fitBounds(group.getBounds().pad(0.1));
      } catch (error) {
      }
    }
  }

  onPageChange(page: unknown): void {
    if (typeof page === 'number' && page > 0) {
      this.hotelSearchStore.setPage(page);
    }
  }

  onBookNow(hotelId: number): void {
    const prefix = this.getAccountPrefix();
    const route = prefix
      ? `/${prefix}/booking-trip/hotels/details/${hotelId}`
      : `/booking-trip/hotels/details/${hotelId}`;
    this.router.navigate([route]);
  }

  private getAccountPrefix(): string {
    const url = this.router.url;
    if (url.includes('/corporate')) return 'corporate';
    if (url.includes('/staff')) return 'staff';
    if (url.includes('/alma')) return 'alma';
    return '';
  }

  goBack(): void {
    const currentUrl = this.router.url;
    const newUrl = currentUrl.replace('/explore-map', '/list');
    this.router.navigateByUrl(newUrl);
  }

  onHotelHover(hotelId: number): void {
    const marker = this.markerMap.get(hotelId);
    if (marker && this.map) {
      this.highlightMarker(marker);
    }
    
    // Also highlight the hotel card in the list
    this.highlightHotelCard(hotelId);
  }

  onHotelLeave(hotelId: number): void {
    const marker = this.markerMap.get(hotelId);
    if (marker) {
      this.unhighlightMarker(marker);
    }
    
    // Also unhighlight the hotel card in the list
    this.unhighlightHotelCard(hotelId);
  }

  onHotelClick(hotelId: number): void {
    // Navigate to hotel details
    this.onBookNow(hotelId);
  }

  private highlightHotelCard(hotelId: number): void {
    // Find hotel card by hotel ID - try multiple selectors
    const selectors = [
      `[data-hotel-id="${hotelId}"]`,
      `.hotel-card[data-id="${hotelId}"]`,
      `.hotel-card:has([data-hotel-id="${hotelId}"])`
    ];
    
    for (const selector of selectors) {
      const hotelCard = document.querySelector(selector);
      if (hotelCard) {
        hotelCard.classList.add('hotel-card-highlighted');
        // Scroll card into view
        hotelCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        break;
      }
    }
  }

  private unhighlightHotelCard(hotelId: number): void {
    // Find hotel card by hotel ID - try multiple selectors
    const selectors = [
      `[data-hotel-id="${hotelId}"]`,
      `.hotel-card[data-id="${hotelId}"]`,
      `.hotel-card:has([data-hotel-id="${hotelId}"])`
    ];
    
    for (const selector of selectors) {
      const hotelCard = document.querySelector(selector);
      if (hotelCard) {
        hotelCard.classList.remove('hotel-card-highlighted');
        break;
      }
    }
  }

  private highlightMarker(marker: L.Marker): void {
    if (this.highlightedMarker && this.highlightedMarker !== marker) {
      this.highlightedMarker.closePopup();
      const prevElement = this.highlightedMarker.getElement();
      if (prevElement) {
        prevElement.classList.remove('marker-highlighted');
      }
    }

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
    setTimeout(() => {
      const hotelCards = document.querySelectorAll('.list-content .hotel-card');
      const hotels = this.hotels();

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


