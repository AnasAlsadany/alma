import { Component, input, output, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { HotelDetailsDrawerComponent } from '../hotel-details-drawer/hotel-details-drawer.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-room-card',
  standalone: true,
  imports: [CommonModule, HotelDetailsDrawerComponent, TranslateModule],
  templateUrl: './room-card.component.html',
  styleUrl: './room-card.component.css'
})
export class RoomCardComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  room = input.required<any>();
  isDrawerOpen = signal<boolean>(false);

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
  }

  navigateToBooking(): void {
    const hotelId = this.route.snapshot.params['id'];
    if (hotelId) {
      // Get the current URL and replace 'details/:id' with 'details-booking/:id'
      const currentUrl = this.router.url;
      const newUrl = currentUrl.replace(/\/details\/\d+/, `/details-booking/${hotelId}`);
      this.router.navigateByUrl(newUrl);
    }
  }
}

