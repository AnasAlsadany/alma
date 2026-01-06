import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

export interface PromoBanner {
  tag: string;
  title: string;
  description: string;
  image: string;
  gradient: string; // CSS Gradient
}

@Component({
  selector: 'app-deals-banner-section',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './deals-banner-section.component.html',
  styleUrl: './deals-banner-section.component.css'
})
export class DealsBannerSectionComponent {
  banners = input<PromoBanner[]>([
    {
      tag: "PROMO_BANNERS.BANNERS.EARLY_BIRD.TAG",
      title: "PROMO_BANNERS.BANNERS.EARLY_BIRD.TITLE",
      description: "PROMO_BANNERS.BANNERS.EARLY_BIRD.DESC",
      gradient: "linear-gradient(to top right, #bfdbfe, #dbeafe)",
      image: "https://picsum.photos/seed/promo1/400/200"
    },
    {
      tag: "PROMO_BANNERS.BANNERS.FAMILY_SAVER.TAG",
      title: "PROMO_BANNERS.BANNERS.FAMILY_SAVER.TITLE",
      description: "PROMO_BANNERS.BANNERS.FAMILY_SAVER.DESC",
      gradient: "linear-gradient(to top right, #fed7aa, #ffedd5)",
      image: "https://picsum.photos/seed/promo2/400/200"
    },
    {
      tag: "PROMO_BANNERS.BANNERS.BUSINESS_CLASS.TAG",
      title: "PROMO_BANNERS.BANNERS.BUSINESS_CLASS.TITLE",
      description: "PROMO_BANNERS.BANNERS.BUSINESS_CLASS.DESC",
      gradient: "linear-gradient(to top right, #bbf7d0, #dcfce7)",
      image: "https://picsum.photos/seed/promo3/400/200"
    }
  ]);
}
