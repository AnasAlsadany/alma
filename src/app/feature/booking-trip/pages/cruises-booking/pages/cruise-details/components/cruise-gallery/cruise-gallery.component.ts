import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cruise-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cruise-gallery.component.html',
  styleUrl: './cruise-gallery.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CruiseGalleryComponent {
  @Input() images: string[] = [];
}
