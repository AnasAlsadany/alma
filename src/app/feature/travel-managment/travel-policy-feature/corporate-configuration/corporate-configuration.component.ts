import { Component, DestroyRef, effect, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import {
  RestrictAirlinesDialogComponent,
  RestrictCountriesDialogComponent,
  RestrictSectorsDialogComponent,
} from './components';
import {
  PolicyRestrictFacade,
  PolicySavingCriteriaFacade,
  type RestrictAirlinePayload,
  type RestrictCountryPayload,
  type RestrictSectorPayload,
} from '../services/state';
import {
  SAVING_CRITERIA_TIME_WINDOW_OPTIONS,
  type SavingCriteriaPayload,
} from '../services/models/policy-saving-criteria';

@Component({
  selector: 'app-corporate-configuration',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    RouterLink,
    CustomBtnComponent,
    SelectInputComponent,
    RestrictCountriesDialogComponent,
    RestrictAirlinesDialogComponent,
    RestrictSectorsDialogComponent,
  ],
  templateUrl: './corporate-configuration.component.html',
  styleUrl: './corporate-configuration.component.css',
})
export class CorporateConfigurationComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly restrict = inject(PolicyRestrictFacade);
  readonly savings = inject(PolicySavingCriteriaFacade);

  readonly timeWindowOptions = [...SAVING_CRITERIA_TIME_WINDOW_OPTIONS];

  readonly restrictCountriesDialogOpen = signal(false);
  readonly restrictAirlinesDialogOpen = signal(false);
  readonly restrictSectorsDialogOpen = signal(false);

  readonly savingsForm = this.fb.nonNullable.group({
    short_haul_time_window: ['', Validators.required],
    long_haul_time_window: ['', Validators.required],
  });

  constructor() {
    effect(() => {
      const criteria = this.savings.savingCriteria();
      if (!criteria) {
        return;
      }
      this.savingsForm.patchValue(
        {
          short_haul_time_window: criteria.short_haul_time_window,
          long_haul_time_window: criteria.long_haul_time_window,
        },
        { emitEvent: false },
      );
    });
  }

  ngOnInit(): void {
    this.restrict.loadRestrictions();
    this.savings.loadSavingCriteria();
  }

  onSaveDetails(): void {
    if (!this.savingsForm.valid) {
      return;
    }

    const payload: SavingCriteriaPayload = this.savingsForm.getRawValue();
    this.savings
      .update(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  onAddCountry(): void {
    this.restrictCountriesDialogOpen.set(true);
  }

  onRestrictCountriesDialogClose(): void {
    this.restrictCountriesDialogOpen.set(false);
  }

  onRestrictCountrySave(payload: RestrictCountryPayload): void {
    this.restrict
      .syncCountries(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.restrictCountriesDialogOpen.set(false),
      });
  }

  onAddAirlines(): void {
    this.restrictAirlinesDialogOpen.set(true);
  }

  onRestrictAirlinesDialogClose(): void {
    this.restrictAirlinesDialogOpen.set(false);
  }

  onRestrictAirlinesSave(payload: RestrictAirlinePayload): void {
    this.restrict
      .syncAirlines(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.restrictAirlinesDialogOpen.set(false),
      });
  }

  onAddSectors(): void {
    this.restrictSectorsDialogOpen.set(true);
  }

  onRestrictSectorsDialogClose(): void {
    this.restrictSectorsDialogOpen.set(false);
  }

  onRestrictSectorsSave(payload: RestrictSectorPayload): void {
    this.restrict
      .createSector(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.restrictSectorsDialogOpen.set(false),
      });
  }

  onResetCountries(): void {
    this.restrict
      .resetCountries()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  onResetAirlines(): void {
    this.restrict
      .resetAirlines()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  onResetSectors(): void {
    this.restrict
      .resetSectors()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
