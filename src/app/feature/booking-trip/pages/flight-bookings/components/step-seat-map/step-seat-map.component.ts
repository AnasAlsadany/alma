import { BookingService } from 'flight-booking/booking.service';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { LineDetailsCardComponent } from "shared/components/cards/line-details-card/line-details-card.component";
import { TripDetailsCardComponent } from "../../../../shared/business/trip-details-card/trip-details-card.component";
import { BookingPageHeadComponent } from "shared/components/booking-page-head/booking-page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { SeatMapComponent, SeatStatus } from "src/app/feature/booking-trip/shared/business/seat-map/seat-map.component";
import { flights } from 'flight-booking/models/mock-data';

@Component({
  selector: 'app-step-seat-map',
  standalone: true,
  imports: [CommonModule, LineDetailsCardComponent, TripDetailsCardComponent, BookingPageHeadComponent, TranslateModule, SeatMapComponent],
  templateUrl: './step-seat-map.component.html',
  styleUrl: './step-seat-map.component.css'
})
export class StepSeatMapComponent {
  BookingService =inject(BookingService)
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  ngOnInit() {
    this.BookingService.currentStep.set(2);
  }

  // UI State
  activeTab = signal<'seat' | 'meal'>('seat');

  // Static data for UI display only
      flights = flights

  // Meal items state (UI only)
  mealItems = signal([
    { id: 'm1', name: 'Snack', price: 20, veg: true, added: false, qty: 0 },
    { id: 'm2', name: 'Hot Foul', price: 26, veg: false, added: false, qty: 0 },
    { id: 'm3', name: 'Hot Meal', price: 27, veg: false, added: false, qty: 0 },
    { id: 'm4', name: 'Chicken Bi', price: 41, veg: false, added: false, qty: 0 },
    { id: 'm5', name: 'Chicken Ti', price: 41, veg: false, added: false, qty: 0 },
  ] as Array<{id:string,name:string,price:number,veg:boolean,added:boolean,qty:number}>);

  onAddMeal(id: string) {
    this.mealItems.update(items => items.map(i => i.id === id ? { ...i, added: true, qty: Math.max(1, i.qty || 1) } : i));
  }

  increaseMeal(id: string) {
    this.mealItems.update(items => items.map(i => i.id === id ? { ...i, qty: (i.qty || 0) + 1, added: true } : i));
  }

  decreaseMeal(id: string) {
    this.mealItems.update(items => items.map(i => {
      if (i.id !== id) return i;
      const next = (i.qty || 0) - 1;
      if (next <= 0) return { ...i, qty: 0, added: false };
      return { ...i, qty: next, added: true };
    }));
  }



  bookingDetails = [
    { key: 'Departure', value: '22 June 2025' },
    { key: 'Traveler', value: '1 Adult' },
    { key: 'Class', value: 'Business' }
  ];

  bookingData = {
    trip_name: 'Jeddah to Dubai',
    status: 'Pending Approval',
    traveler_name: 'Amr Al-Rashid',
  };

  setTab(tab: 'seat' | 'meal') {
    this.activeTab.set(tab);
  }

  // Navigate to confirmation step
  continueToConfirmation() {
    this.router.navigate(['confirmation'], { relativeTo: this.route });
  }



  //  seate  fack data
  planeSeats = [
    {
      row: 1,
      left: [
        { row:1,col:'A',status:'free'},
        { row:1,col:'B',status:'booked'},
        { row:1,col:'C',status:'booked'},
      ],
      right: [
        { row:1,col:'D',status:'free'},
        { row:1,col:'E',status:'booked'},
        { row:1,col:'F',status:'booked'},
      ]
    }
  ];

  mockSeatData: Record<string, SeatStatus> = {
    // Row 1: Free (Green) on edges, Booked (Grey) in middle
    '1A': 'free', '1B': 'booked', '1C': 'booked', '1D': 'free', '1E': 'booked', '1F': 'booked',
    // Row 2: Same but 2C is green
    '2A': 'free', '2B': 'booked', '2C': 'free', '2D': 'booked', '2E': 'booked', '2F': 'booked',
    // Row 3: Non-reclining with dots (shown as exit status in current logic)
    '3A': 'exit', '3B': 'exit', '3C': 'booked', '3D': 'exit', '3E': 'exit', '3F': 'exit',
    // Row 4: Pink (Price 2) pattern
    '4A': 'price2', '4B': 'booked', '4C': 'price2', '4D': 'booked', '4E': 'price2', '4F': 'booked',
    // Row 5: Grey/Green pattern
    '5A': 'booked', '5B': 'free', '5C': 'booked', '5D': 'booked', '5E': 'booked', '5F': 'booked',
    // Row 6: Green grouping
    '6A': 'free', '6B': 'free', '6C': 'booked', '6D': 'free', '6E': 'booked', '6F': 'booked',
    // Row 7: Blue (Price 1) grouping
    '7A': 'booked', '7B': 'booked', '7C': 'booked', '7D': 'price1', '7E': 'price1', '7F': 'booked',
    // Row 8: Non-reclining with dots
    '8A': 'exit', '8B': 'exit', '8C': 'exit', '8D': 'exit', '8E': 'booked', '8F': 'exit',
    // Row 9: All dots
    '9A': 'exit', '9B': 'exit', '9C': 'exit', '9D': 'exit', '9E': 'exit', '9F': 'exit'
  };

  onSeatChange(v:any){
    console.log('Selected Seats:', v);
  }
}
