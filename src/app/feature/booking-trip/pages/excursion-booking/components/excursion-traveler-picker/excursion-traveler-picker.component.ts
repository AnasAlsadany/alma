import {
  Component,
  ElementRef,
  HostListener,
  Input,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  formatParticipants,
  parseParticipants,
} from '../../utils/excursion-participants.util';

export type TravelerCounterType = 'adults' | 'children' | 'seniors';

@Component({
  selector: 'app-excursion-traveler-picker',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './excursion-traveler-picker.component.html',
  styleUrl: './excursion-traveler-picker.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ExcursionTravelerPickerComponent),
      multi: true,
    },
  ],
})
export class ExcursionTravelerPickerComponent implements ControlValueAccessor {
  @Input() placeholder = '';

  isOpen = false;
  adults = 1;
  children = 0;
  /** UI: Senior. Mapped to API `infants`. */
  seniors = 0;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isOpen = false;
    }
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.onTouched();
    }
  }

  increment(type: TravelerCounterType): void {
    if (type === 'adults' && this.adults < 20) this.adults++;
    if (type === 'children' && this.children < 10) this.children++;
    if (type === 'seniors' && this.seniors < 10) this.seniors++;
    this.emitValue();
  }

  decrement(type: TravelerCounterType): void {
    if (type === 'adults' && this.adults > 1) this.adults--;
    if (type === 'children' && this.children > 0) this.children--;
    if (type === 'seniors' && this.seniors > 0) this.seniors--;
    this.emitValue();
  }

  get displayValue(): string {
    return formatParticipants(this.adults, this.children, this.seniors);
  }

  writeValue(value: string | null): void {
    if (!value) {
      return;
    }
    const parsed = parseParticipants(value);
    this.adults = parsed.adults;
    this.children = parsed.children;
    this.seniors = parsed.infants;
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  private emitValue(): void {
    this.onChange(formatParticipants(this.adults, this.children, this.seniors));
  }
}
