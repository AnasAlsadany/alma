import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { TranslateModule } from '@ngx-translate/core';
import { FooterComponent } from "../../shared/components/footer/footer.component";
import { DelegatedBannerComponent } from '../../feature/delegated-access/delegated-banner/delegated-banner.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, TranslateModule, FooterComponent, DelegatedBannerComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent {

  downloadApp(): void {
   window.open('https://v1.codetech-sa-dev.com/alma_v1.apk', '_blank');
  }
}
