import { Component, input, signal } from '@angular/core';
import { AmenitiesHotelDrawerComponent } from '../amenities-hotel-drawer/amenities-hotel-drawer.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hotel-amenities-section',
  standalone: true,
  imports: [ AmenitiesHotelDrawerComponent,TranslateModule],
  templateUrl: './hotel-amenities-section.component.html',
  styleUrl: './hotel-amenities-section.component.css'
})
export class HotelAmenitiesSectionComponent {
  amenities = input.required<any>();
  isDrawerOpen = signal<boolean>(false);

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
  }
}

