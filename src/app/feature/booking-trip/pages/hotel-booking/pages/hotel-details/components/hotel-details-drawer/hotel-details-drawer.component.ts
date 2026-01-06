import { Component, input, output, signal, effect, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';

@Component({
  selector: 'app-hotel-details-drawer',
  standalone: true,
  imports: [CommonModule, DrawerComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './hotel-details-drawer.component.html',
  styleUrl: './hotel-details-drawer.component.css'
})
export class HotelDetailsDrawerComponent {
  visible = input.required<boolean>();
  room = input.required<any>();
  visibleChange = output<boolean>();

  internalVisible = signal<boolean>(false);

  // Mock room details data
  roomDetails = signal({
    size: '309 sq.ft',
    view: 'City view',
    bathroom: '1 Bathroom',
    beds: '1 Double Beds',
    description: 'Enjoy a spacious room featuring one luxurious king-size bed, modern furnishings, and a comfortable seating area. Ideal for solo travelers or couples seeking comfort and style.'
  });

  // Mock room images for carousel
  roomImages = signal<string[]>([
    'assets/FakeImage/hotel2.svg',
    'assets/FakeImage/hotel1.svg',
    'assets/FakeImage/hotel5.svg',
    'assets/FakeImage/hotel2.svg'
  ]);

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
