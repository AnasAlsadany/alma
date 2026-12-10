import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";

@Component({
  selector: 'app-offline-booking-feature',
  imports: [PageHeadComponent, TranslateModule, RouterOutlet, RouterLink , RouterLinkActive ],
  templateUrl: './offline-booking-feature.component.html',
  styleUrl: './offline-booking-feature.component.css'
})
export class OfflineBookingFeatureComponent {

}
