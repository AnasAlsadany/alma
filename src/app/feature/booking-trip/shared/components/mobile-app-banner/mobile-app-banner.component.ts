import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-mobile-app-banner',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './mobile-app-banner.component.html',
  styleUrl: './mobile-app-banner.component.css',
})
export class MobileAppBannerComponent {}
