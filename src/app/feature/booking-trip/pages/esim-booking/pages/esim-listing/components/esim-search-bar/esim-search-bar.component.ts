import { Component, ChangeDetectionStrategy, inject, input, output, effect, DestroyRef } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-esim-search-bar',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    CustomBtnComponent
  ],
  templateUrl: './esim-search-bar.component.html',
  styleUrl: './esim-search-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimSearchBarComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);


  readonly planTypeOptions = input.required<SelectOption[]>();

  readonly locationOptions = input<SelectOption[]>([]);

  readonly locationPlaceholder = input<string>('ESIM_BOOKING.SELECT_LOCATION');

  readonly bookingForOptions = input<SelectOption[]>([]);

  readonly bookingFor = input<(string | number)[]>([]);

  readonly initialPlanType = input<string>('Local');


  readonly planTypeChanged = output<string>();

  readonly locationChanged = output<string>();

  readonly searchTextChanged = output<string>();

  readonly bookingForChanged = output<(string | number)[]>();

  readonly searchClicked = output<void>();

  readonly locationFocused = output<void>();


  readonly searchForm = this.fb.group({
    planType: ['Local'],
    searchCountry: [''],
    bookingFor: [[] as (string | number)[]]
  });

  constructor() {
    this.subscribeToFormChanges();
    this.syncInputsToForm();
  }

  onSearchClick(): void {
    this.searchClicked.emit();
  }


  private subscribeToFormChanges(): void {
    this.searchForm.get('planType')!.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(val => this.planTypeChanged.emit(val));

    this.searchForm.get('searchCountry')!.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(val => {
        this.locationChanged.emit(val);
        this.searchTextChanged.emit(val);
      });

    this.searchForm.get('bookingFor')!.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.bookingForChanged.emit(Array.isArray(value) ? value : []);
      });
  }

  private syncInputsToForm(): void {
    effect(() => {
      this.searchForm.patchValue(
        { bookingFor: this.bookingFor() },
        { emitEvent: false }
      );
    });

    effect(() => {
      this.searchForm.patchValue(
        { planType: this.initialPlanType() },
        { emitEvent: false }
      );
    });
  }
}
