import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChildren,
  QueryList,
  ElementRef,
  OnInit,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { interval, Subject, takeUntil } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/lang.service';

@Component({
  selector: 'app-otp',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './otp.component.html',
  styleUrls: ['./otp.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OtpComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() length: number = 6;
  @Input() disabled: boolean = false;
  @Input() mask: boolean = false;
  @Input() autofocus: boolean = true;
  @Input() value: string | null = null;
  @Input() isResending: boolean = false;

  @Output() valueChange = new EventEmitter<string>();
  @Output() completed = new EventEmitter<string>();
  @Output() resend = new EventEmitter<void>();

  countdown = 300;
  timerDisplay = '5:00';
  private destroy$ = new Subject<void>();
  disabledTime = false;

  @ViewChildren('otpInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  digits: string[] = [];
  trackByIndex = (idx: number) => idx;

  constructor(
    public translationService: TranslationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.startTimer();

    // Validate length input
    if (this.length <= 0) {
      this.length = 6;
    }
    this.digits = new Array(this.length).fill('');
    if (this.value) {
      this.setFromValue(this.value);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Handle changes to the value input
    if (changes['value'] && changes['value'].currentValue) {
      this.setFromValue(changes['value'].currentValue);
    }
  }

  ngAfterViewInit(): void {
    if (this.autofocus && this.inputs?.first?.nativeElement) {
      this.inputs.first.nativeElement.focus(); // Simplified autofocus logic
    }
  }

  onInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    // Only allow one digit in the active input
    const value = input.value.replace(/\D/g, '').slice(0, 1);
    this.digits[index] = value;
    input.value = value;

    this.emit();

    if (value && index < this.length - 1) {
      this.focusIndex(index + 1);
    } else if (this.digits.join('').length === this.length) {
      this.completed.emit(this.digits.join(''));
    }
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace') {
      if (this.digits[index]) {
        this.digits[index] = '';
        input.value = '';
        this.emit();
        event.preventDefault();
        return;
      }
      if (index > 0) {
        const prevRef = this.inputs.get(index - 1);
        if (prevRef) {
          this.digits[index - 1] = '';
          prevRef.nativeElement.value = '';
          prevRef.nativeElement.focus();
          prevRef.nativeElement.select();
        }
        this.emit();
        event.preventDefault();
      }
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      this.focusIndex(index - 1);
      event.preventDefault();
    }
    if (event.key === 'ArrowRight' && index < this.length - 1) {
      this.focusIndex(index + 1);
      event.preventDefault();
    }
  }

  onPaste(event: ClipboardEvent, index: number): void {
    // Only handle paste on the first input
    if (index !== 0) return;
    const pasted = event.clipboardData?.getData('text') ?? '';
    const sanitized = pasted.replace(/\D/g, '').slice(0, this.length);
    if (!sanitized) return;
    event.preventDefault();
    this.setFromValue(sanitized);
  }

  setFromValue(code: string): void {
    const sanitized = code.replace(/\D/g, '').slice(0, this.length);
    this.digits = new Array(this.length).fill('');
    for (let i = 0; i < sanitized.length; i++) {
      this.digits[i] = sanitized.charAt(i);
    }
    if (this.inputs) {
      this.inputs.forEach((ref, idx) => {
        ref.nativeElement.value = this.digits[idx] ?? '';
      });
      const focusIndex = Math.min(sanitized.length, this.length - 1);
      this.focusIndex(focusIndex);
    }
    this.emit();
    if (sanitized.length === this.length) {
      this.completed.emit(this.digits.join(''));
    }
  }

  focusIndex(index: number): void {
    const ref = this.inputs?.get(index);
    if (ref?.nativeElement) {
      ref.nativeElement.focus();
      ref.nativeElement.select();
    }
  }

  emit(): void {
    const joined = this.digits.join('');
    this.valueChange.emit(joined);
    this.cdr.markForCheck();
  }

  onResend(): void {
    if (!this.disabled) {
      this.resend.emit();
    }
  }

  startTimer(): void {
    this.disabledTime = true;
    this.countdown = 10; // Reset to 5 minutes
    this.updateTimerDisplay();

    // Run timer every second
    interval(1000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.countdown--;
        this.updateTimerDisplay();
        if (this.countdown <= 0) {
          this.disabledTime = false; // Enable button when timer reaches 0
          this.destroy$.next(); // Stop the timer
        }
        this.cdr.markForCheck();
      });
  }

  updateTimerDisplay(): void {
    const minutes = Math.floor(this.countdown / 60);
    const seconds = this.countdown % 60;
    this.timerDisplay = `${minutes}:${seconds.toString().padStart(2, '0')}`; // Format as mm:ss
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
