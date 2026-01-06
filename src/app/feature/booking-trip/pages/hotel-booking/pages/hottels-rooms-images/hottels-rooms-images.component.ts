import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HotelsSliderImagesComponent } from './hotels-slider-images/hotels-slider-images.component';
import { TranslateModule } from '@ngx-translate/core';
import { RoutingUtil } from '../../../../utils/routing.util';

interface ImageCategory {
  name: string;
  images: string[];
}

@Component({
  selector: 'app-hottels-rooms-images',
  standalone: true,
  imports: [CommonModule, HotelsSliderImagesComponent,TranslateModule],
  templateUrl: './hottels-rooms-images.component.html',
  styleUrl: './hottels-rooms-images.component.css'
})
export class HottelsRoomsImagesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private routingUtil = inject(RoutingUtil);

  hotelId: string | null = null;
  activeTab = signal<string>('Room');

  hotel = signal({
    name: 'The Ritz-Carlton Dubai...',
    id: 1
  });

  imageCategories = signal<Record<string, ImageCategory>>({
    Room: {
      name: 'HOTEL_LIST.ROOM',
      images: [
        'assets/FakeImage/hotel1.svg',
        'assets/FakeImage/hotel2.svg',
        'assets/FakeImage/hotel1.svg',
        'assets/FakeImage/hotel1.svg',
        'assets/FakeImage/hotel5.svg',
        'assets/FakeImage/hotel2.svg'
      ]
    },
    Washroom: {
      name: 'HOTEL_LIST.WASHROOM',
      images: [
        'assets/FakeImage/hotel1.svg',
        'assets/FakeImage/hotel2.svg',
        'assets/FakeImage/hotel5.svg'
      ]
    },
    Outdoor: {
      name: 'HOTEL_LIST.OUTDOOR',
      images: [
        'assets/FakeImage/hotel1.svg',
        'assets/FakeImage/hotel2.svg',
        'assets/FakeImage/hotel5.svg'
      ]
    },
    'Swimming Pool': {
      name: 'HOTEL_LIST.SWIMMING_POOL',
      images: [
        'assets/FakeImage/hotel1.svg',
        'assets/FakeImage/hotel2.svg',
        'assets/FakeImage/hotel5.svg'
      ]
    },
    Restaurant: {
      name: 'HOTEL_LIST.RESTAURANT',
      images: [
        'assets/FakeImage/hotel1.svg',
        'assets/FakeImage/hotel2.svg',
        'assets/FakeImage/hotel5.svg'
      ]
    }
  });

  get tabs(): string[] {
    return Object.keys(this.imageCategories());
  }

  get currentImages(): string[] {
    return this.imageCategories()[this.activeTab()]?.images || [];
  }

  // Slider state
  isSliderOpen = signal<boolean>(false);
  selectedImageIndex = signal<number>(0);

  ngOnInit(): void {
    this.hotelId = this.route.snapshot.params['id'];
    // Load hotel data based on ID if needed
  }

  setActiveTab(tab: string): void {
    this.activeTab.set(tab);
  }

  goBack(): void {
    // Get the current URL and replace 'images/:id' with 'details/:id'
    const currentUrl = this.router.url;
    const newUrl = currentUrl.replace(/\/images\/\d+/, `/details/${this.hotelId}`);
    this.router.navigateByUrl(newUrl);
  }

  onSelectRoom(): void {
    // Navigate to details-booking/:id using dynamic route
    this.routingUtil.navigate(`hotels/details-booking/${this.hotelId}`);
  }

  openSlider(index: number): void {
    this.selectedImageIndex.set(index);
    this.isSliderOpen.set(true);
  }

  closeSlider(): void {
    this.isSliderOpen.set(false);
  }
}
