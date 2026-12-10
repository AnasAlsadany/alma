import { Component, forwardRef, ElementRef, HostListener, Input, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-room-guest-picker',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './room-guest-picker.component.html',
  styleUrls: ['./room-guest-picker.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RoomGuestPickerComponent),
      multi: true
    }
  ]
})
export class RoomGuestPickerComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() placeholder: string = '';
  
  isOpen = false;
  
  rooms = 1;
  adults = 1;
  children = 0;
  infants = 0;

  onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.onTouched();
    }
  }

  apply(): void {
    this.isOpen = false;
  }

  increment(type: 'rooms' | 'adults' | 'children' | 'infants'): void {
    if (type === 'rooms' && this.rooms < 10) this.rooms++;
    if (type === 'adults' && this.adults < 20) this.adults++;
    if (type === 'children' && this.children < 10) this.children++;
    if (type === 'infants' && this.infants < 5) this.infants++;
    
    if (type === 'rooms' && this.adults < this.rooms) {
      this.adults = this.rooms;
    }
    
    this.updateValue();
  }

  decrement(type: 'rooms' | 'adults' | 'children' | 'infants'): void {
    if (type === 'rooms' && this.rooms > 1) this.rooms--;
    if (type === 'adults' && this.adults > 1) this.adults--;
    if (type === 'children' && this.children > 0) this.children--;
    if (type === 'infants' && this.infants > 0) this.infants--;
    
    if (type === 'adults' && this.adults < this.rooms) {
      this.rooms = this.adults;
    }
    
    this.updateValue();
  }

  private updateValue(): void {
    const value = this.formatValue();
    this.onChange(value);
  }

  private formatValue(): string {
    const parts = [];
    parts.push(`${this.rooms} ${this.rooms === 1 ? 'Room' : 'Rooms'}`);
    parts.push(`${this.adults} ${this.adults === 1 ? 'Adult' : 'Adults'}`);
    if (this.children > 0) parts.push(`${this.children} ${this.children === 1 ? 'Child' : 'Children'}`);
    if (this.infants > 0) parts.push(`${this.infants} ${this.infants === 1 ? 'Infant' : 'Infants'}`);
    
    return parts.join(', ');
  }

  writeValue(value: string): void {
    if (!value) return;
    
    const roomMatch = value.match(/(\d+)\s*Room/i);
    const adultMatch = value.match(/(\d+)\s*Adult/i);
    const childMatch = value.match(/(\d+)\s*(?:Child|Children)/i);
    const infantMatch = value.match(/(\d+)\s*Infant/i);

    if (roomMatch) this.rooms = parseInt(roomMatch[1], 10);
    if (adultMatch) this.adults = parseInt(adultMatch[1], 10);
    if (childMatch) this.children = parseInt(childMatch[1], 10);
    if (infantMatch) this.infants = parseInt(infantMatch[1], 10);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  
  get displayValue(): string {
    return this.formatValue();
  }
}
