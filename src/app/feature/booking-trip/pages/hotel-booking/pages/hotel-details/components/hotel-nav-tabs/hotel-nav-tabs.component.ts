import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hotel-nav-tabs',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div class="nav-tabs-wrapper d-flex justify-content-between align-items-center mt-4 ">
      <div class="tabs d-flex gap-4">
        <a href="#overview" class="tab-link active">{{ 'HOTEL_DETAILS.OVERVIEW' | translate }}</a>
        <a href="#amenities" class="tab-link">{{ 'HOTEL_DETAILS.AMENITIES' | translate }}</a>
        <a href="#rooms" class="tab-link">{{ 'HOTEL_DETAILS.ROOMS' | translate }}</a>
        <a href="#location" class="tab-link">{{ 'HOTEL_DETAILS.LOCATION' | translate }}</a>
        <a href="#reviews" class="tab-link">{{ 'HOTEL_DETAILS.REVIEWS' | translate }}</a>
      </div>
      <div class="action">
        <button class="btn-select-room" (click)="navigateToBooking()">{{ 'HOTEL_DETAILS.SELECT_ROOM' | translate }}</button>
      </div>
    </div>
  `,
  styles: [`
    .nav-tabs-wrapper {
      position: sticky;
      top: 0;
      background: var(--main-bg);
      z-index: 100;
      padding: 10px 0;
    }
    .tab-link {
      font-size: 14px;
      color: var(--main-text);
      text-decoration: none;
      padding-bottom: 12px;
      font-weight: 400;
      border-bottom: 2px solid transparent;
    }
    .tab-link:hover, .tab-link.active {
      color: var(--user-theme-color);
      border-bottom-color: var(--user-theme-color);
    }
    .btn-select-room {
      background: var(--user-theme-color);
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      cursor: pointer;
    }
  `]
})
export class HotelNavTabsComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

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

