import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';

@Component({
  selector: 'app-booking-details',
  imports: [CommonModule, TranslateModule, RouterLink, RouterLinkActive, RouterModule],
  templateUrl: './booking-details.component.html',
  styleUrl: './booking-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class BookingDetailsComponent {
}
