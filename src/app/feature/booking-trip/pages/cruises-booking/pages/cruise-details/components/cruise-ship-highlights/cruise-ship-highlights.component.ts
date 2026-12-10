import {
  Component,
  ChangeDetectionStrategy,
  input,
  CUSTOM_ELEMENTS_SCHEMA,
  ViewChild,
  ElementRef,
  AfterViewInit,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CruiseItineraryHighlightCard } from '../../../../services/models/cruise-itinerary.models';

@Component({
  selector: 'app-cruise-ship-highlights',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './cruise-ship-highlights.component.html',
  styleUrl: './cruise-ship-highlights.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseShipHighlightsComponent implements AfterViewInit {
  highlightCards = input<CruiseItineraryHighlightCard[]>([]);
  subtitle = input<string>('');
  fallbackImage = input<string>('');

  readonly staticImages = [
    'assets/FakeImage/Shiphighlights1.png',
    'assets/FakeImage/Shiphighlights2.png',
    'assets/FakeImage/Shiphighlights3.png',
  ];

  @ViewChild('swiper') swiper!: ElementRef<HTMLElement & { initialize?: () => void }>;
  @ViewChild('prevBtn') prevBtn!: ElementRef<HTMLElement>;
  @ViewChild('nextBtn') nextBtn!: ElementRef<HTMLElement>;

  private swiperInitialized = false;

  constructor() {
    effect(() => {
      this.highlightCards();
      if (this.swiperInitialized) {
        queueMicrotask(() => this.initSwiper());
      }
    });
  }

  ngAfterViewInit(): void {
    this.initSwiper();
    this.swiperInitialized = true;
  }

  displayCards(): CruiseItineraryHighlightCard[] {
    return this.highlightCards().map((card, index) => ({
      ...card,
      imageUrl: this.getStaticImage(index),
    }));
  }

  getStaticImage(index: number): string {
    if (!this.staticImages.length) return '';
    return this.staticImages[index % this.staticImages.length];
  }

  private initSwiper(): void {
    const swiperEl = this.swiper?.nativeElement;
    if (!swiperEl || !this.prevBtn?.nativeElement || !this.nextBtn?.nativeElement) {
      return;
    }

    Object.assign(swiperEl, {
      navigation: {
        nextEl: this.nextBtn.nativeElement,
        prevEl: this.prevBtn.nativeElement,
      },
      slidesPerView: 3,
      spaceBetween: 24,
      breakpoints: {
        0: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
    });

    swiperEl.initialize?.();
  }
}
