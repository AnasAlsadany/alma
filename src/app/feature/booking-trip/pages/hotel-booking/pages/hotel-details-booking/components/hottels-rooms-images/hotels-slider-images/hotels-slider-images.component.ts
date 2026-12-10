import { Component, input, output, effect, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-hotels-slider-images',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hotels-slider-images.component.html',
  styleUrl: './hotels-slider-images.component.css'
})
export class HotelsSliderImagesComponent {
  images = input.required<ReadonlyArray<string>>();
  initialIndex = input<number>(0);
  isOpen = input<boolean>(false);
  
  closeSlider = output<void>();

  selectedIndex = 0;

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.selectedIndex = this.initialIndex();
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });
  }

  selectImage(index: number): void {
    this.selectedIndex = index;
  }

  close(): void {
    document.body.style.overflow = '';
    this.closeSlider.emit();
  }

  get selectedImage(): string {
    return this.images()[this.selectedIndex] || '';
  }

  @HostListener('document:keydown.escape', ['$event'])
  handleEscape(event: Event): void {
    if (this.isOpen()) {
      this.close();
    }
  }
}
