import { Component, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-amenities-hotel-drawer',
  standalone: true,
  imports: [CommonModule, DrawerComponent, TranslateModule],
  templateUrl: './amenities-hotel-drawer.component.html',
  styleUrl: './amenities-hotel-drawer.component.css'
})
export class AmenitiesHotelDrawerComponent {
  visible = input.required<boolean>();
  amenities = input.required<any>();
  visibleChange = output<boolean>();

  internalVisible = signal<boolean>(false);

  constructor() {
    effect(() => {
      const newValue = this.visible();
      this.internalVisible.set(newValue);
    });
  }

  onDrawerVisibleChange(value: boolean): void {
    this.internalVisible.set(value);
    this.visibleChange.emit(value);
  }
}
