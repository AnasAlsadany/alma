import { Component, Input, signal, computed, inject, HostListener, ElementRef, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NG_VALIDATORS, Validator, AbstractControl, ValidationErrors, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

export interface TravelersValue {
  rooms: number;
  adults: number;
  children: number;
  infants: number;
  travelClass?: string;
}

@Component({
  selector: 'app-dropdown-treavelers-select',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropdownTreavelersSelectComponent),
      multi: true
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => DropdownTreavelersSelectComponent),
      multi: true
    }
  ],
  templateUrl: './dropdown-treavelers-select.component.html',
  styleUrl: './dropdown-treavelers-select.component.css'
})
export class DropdownTreavelersSelectComponent implements ControlValueAccessor, Validator {
  private readonly elementRef = inject(ElementRef);
  private readonly translateService = inject(TranslateService);

  @Input() enableRooms = false;
  @Input() enableClass = false;
  @Input() label = 'Room & Guest';
  @Input() classOptions: Array<{ value: string; label: string }> = [];

  readonly isOpen = signal(false);
  readonly disabled = signal(false);
  readonly rooms = signal(1);
  readonly adults = signal(1);
  readonly children = signal(0);
  readonly infants = signal(0);
  readonly travelClass = signal<string>('');

  readonly displayText = computed(() => {
    const totalGuests = this.adults() + this.children();
    const guestText = totalGuests === 1 ? 'Traveler' : 'Travelers';
    if (this.enableRooms) {
      const roomText = this.rooms() === 1 ? 'Room' : 'Rooms';
      return `${totalGuests} ${guestText}, ${this.rooms()} ${roomText}`;
    }
    return `${totalGuests} ${guestText}`;
  });

  readonly displaySubtext = computed(() => {
    if (this.enableClass && this.travelClass()) {
      return this.travelClass();
    }
    if (this.enableRooms) {
      const roomText = this.rooms() === 1 ? 'Room' : 'Rooms';
      return `${this.rooms()} ${roomText}`;
    }
    return '';
  });

  readonly validationError = computed(() => {
    if (this.adults() < 1) {
      return this.translateService.instant('HOME_SEARCH.TRAVELERS_SELECT.AT_LEAST_1_ADULT_REQUIRED');
    }
    if (this.infants() > this.adults()) {
      return this.translateService.instant('HOME_SEARCH.TRAVELERS_SELECT.INFANTS_CANNOT_EXCEED_ADULTS');
    }
    if (this.enableRooms && this.rooms() < 1) {
      return this.translateService.instant('HOME_SEARCH.TRAVELERS_SELECT.AT_LEAST_1_ROOM_REQUIRED');
    }
    return null;
  });

  readonly isApplyDisabled = computed(() => {
    return this.validationError() !== null;
  });

  private onChange = (value: TravelersValue) => {};
  private onTouched = () => {};

  private emitValue(): void {
    const value: TravelersValue = {
      rooms: this.enableRooms ? this.rooms() : 0,
      adults: this.adults(),
      children: this.children(),
      infants: this.infants(),
      travelClass: this.travelClass() || undefined
    };
    this.onChange(value);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  toggleDropdown(): void {
    if (this.disabled()) {
      return;
    }
    this.isOpen.update(open => !open);
  }

  incrementRooms(): void {
    if (this.enableRooms) {
      this.rooms.update(v => v + 1);
      this.emitValue();
    }
  }

  decrementRooms(): void {
    if (this.enableRooms && this.rooms() > 1) {
      this.rooms.update(v => v - 1);
      this.emitValue();
    }
  }

  incrementAdults(): void {
    this.adults.update(v => v + 1);
    this.emitValue();
  }

  decrementAdults(): void {
    if (this.adults() > 1) {
      this.adults.update(v => v - 1);
      if (this.infants() > this.adults()) {
        this.infants.set(this.adults());
      }
      this.emitValue();
    }
  }

  incrementChildren(): void {
    this.children.update(v => v + 1);
    this.emitValue();
  }

  decrementChildren(): void {
    if (this.children() > 0) {
      this.children.update(v => v - 1);
      this.emitValue();
    }
  }

  incrementInfants(): void {
    if (this.infants() < this.adults()) {
      this.infants.update(v => v + 1);
      this.emitValue();
    }
  }

  decrementInfants(): void {
    if (this.infants() > 0) {
      this.infants.update(v => v - 1);
      this.emitValue();
    }
  }

  apply(): void {
    if (!this.isApplyDisabled()) {
      this.isOpen.set(false);
      this.onTouched();
    }
  }

  writeValue(value: TravelersValue | null): void {
    if (value) {
      this.rooms.set(this.enableRooms ? value.rooms : 0);
      this.adults.set(value.adults || 1);
      this.children.set(value.children || 0);
      this.infants.set(value.infants || 0);
      this.travelClass.set(this.enableClass && value.travelClass ? value.travelClass : (this.enableClass && this.classOptions.length > 0 ? this.classOptions[0].value : ''));
    } else {
      this.rooms.set(this.enableRooms ? 1 : 0);
      this.adults.set(1);
      this.children.set(0);
      this.infants.set(0);
      this.travelClass.set(this.enableClass && this.classOptions.length > 0 ? this.classOptions[0].value : '');
    }
  }

  setTravelClass(value: string): void {
    this.travelClass.set(value);
    this.emitValue();
  }

  registerOnChange(fn: (value: TravelersValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
    if (isDisabled && this.isOpen()) {
      this.isOpen.set(false);
    }
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value as TravelersValue | null;
    if (!value) {
      return { required: true };
    }

    if (value.adults < 1) {
      return { minAdults: true };
    }

    if (value.infants > value.adults) {
      return { infantsExceedAdults: true };
    }

    if (this.enableRooms && value.rooms < 1) {
      return { minRooms: true };
    }

    return null;
  }
}
