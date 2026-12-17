import {
  Component,
  OnInit,
  computed,
  inject,
  signal,
  ViewChild,
  DestroyRef,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SnackbarService } from 'shared/components/snackbar';
import { MarkupService } from '../services/markup.service';
import { MarkupState } from '../state/markup.state';
import { toMarkupApiError, markupStatusMessage } from '../utils/markup-api-error.util';
import { FlightFormComponent } from '../markup-edit/forms/flight/flight-form.component';
import { HotelFormComponent } from '../markup-edit/forms/hotel/hotel-form.component';
import { CabFormComponent } from '../markup-edit/forms/cab/cab-form.component';
import { TrainFormComponent } from '../markup-edit/forms/train/train-form.component';
import { CruiseFormComponent } from '../markup-edit/forms/cruise/cruise-form.component';
import { HolidaysFormComponent } from '../markup-edit/forms/holidays/holidays-form.component';
import { InsuranceFormComponent } from '../markup-edit/forms/insurance/insurance-form.component';
import { ExcursionFormComponent } from '../markup-edit/forms/excursion/excursion-form.component';
import { VisaFormComponent } from '../markup-edit/forms/visa/visa-form.component';
import { EsimFormComponent } from '../markup-edit/forms/esim/esim-form.component';
import { TabsComponent } from '../../../booking-trip/shared/ui/tabs/tabs.component';
import type { MarkupEditType } from '@markup-feature/models';

@Component({
  selector: 'app-add-markup',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    CustomBtnComponent,
    SelectInputComponent,
    InputTextComponent,
    TabsComponent,
    FlightFormComponent,
    HotelFormComponent,
    CabFormComponent,
    TrainFormComponent,
    CruiseFormComponent,
    HolidaysFormComponent,
    InsuranceFormComponent,
    ExcursionFormComponent,
    VisaFormComponent,
    EsimFormComponent,
  ],
  templateUrl: './add-markup.component.html',
  styleUrl: './add-markup.component.css',
})
export class AddMarkupComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly markupService = inject(MarkupService);
  private readonly markupState = inject(MarkupState);
  private readonly translate = inject(TranslateService);
  private readonly snackbar = inject(SnackbarService);

  @ViewChild(FlightFormComponent) flightFormRef?: FlightFormComponent;
  @ViewChild(HotelFormComponent) hotelFormRef?: HotelFormComponent;
  @ViewChild(CabFormComponent) cabFormRef?: CabFormComponent;
  @ViewChild(TrainFormComponent) trainFormRef?: TrainFormComponent;
  @ViewChild(CruiseFormComponent) cruiseFormRef?: CruiseFormComponent;
  @ViewChild(HolidaysFormComponent) holidaysFormRef?: HolidaysFormComponent;
  @ViewChild(InsuranceFormComponent) insuranceFormRef?: InsuranceFormComponent;
  @ViewChild(ExcursionFormComponent) excursionFormRef?: ExcursionFormComponent;
  @ViewChild(VisaFormComponent) visaFormRef?: VisaFormComponent;
  @ViewChild(EsimFormComponent) esimFormRef?: EsimFormComponent;

  readonly activeTab = signal<string>('FLIGHT');
  readonly loading = signal(false);
  readonly editType = computed(
    () => (this.activeTab()?.toLowerCase() ?? 'flight') as MarkupEditType
  );
  readonly tabLabels = computed(() => {
    const services = this.markupState.services();
    return services.length
      ? services.map((service) => service.label.toUpperCase())
      : ['FLIGHT'];
  });
  readonly corporateOptions = computed(() =>
    this.markupState.corporates().map((corporate) => ({
      value: corporate.id,
      label: corporate.name,
    }))
  );

  readonly addForm = this.fb.nonNullable.group({
    markupName: ['', Validators.required],
    corporate: ['', Validators.required],
  });

  get activeTabBinding(): string {
    return this.activeTab();
  }
  set activeTabBinding(v: string) {
    this.activeTab.set(v ?? 'FLIGHT');
  }

  ngOnInit(): void {
    this.markupState.loadOptions();
    this.markupState.loadCorporates();
  }

  onCancel(): void {
    this.router.navigate(['/alma/markup']);
  }

  onSave(): void {
    this.addForm.markAllAsTouched();
    const currentForm = this.getCurrentFormRef();
    if (!currentForm) {
      this.snackbar.error(this.translate.instant('MARKUP_SAVE_FAILED'));
      return;
    }
    currentForm.form.markAllAsTouched();

    const blocking = this.blockingFieldLabels(currentForm);
    if (blocking.length) {
      this.snackbar.error(
        `${this.translate.instant('PLEASE_FILL_REQUIRED_FIELDS')}: ${blocking.join(', ')}`
      );
      return;
    }

    if (!this.markupState.serviceImplemented(this.editType())) {
      this.snackbar.error(this.translate.instant('MARKUP_SERVICE_COMING_SOON'));
      return;
    }

    const { markupName, corporate } = this.addForm.getRawValue();
    this.loading.set(true);

    this.markupService
      .createProfile({
        name: markupName.trim(),
        corporate_id: corporate,
        rules: [currentForm.buildRulePayload()],
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.markupState.refresh();
          this.router.navigate(['/alma/markup']);
        },
        error: (error) => {
          this.loading.set(false);
          const apiError = toMarkupApiError(error, this.translate.instant('MARKUP_SAVE_FAILED'));
          const message = markupStatusMessage(apiError.status, apiError.message);
          this.applyFieldErrors(apiError.fieldErrors, currentForm);
          this.snackbar.error(message);
        },
      });
  }

  showFieldError(name: string): boolean {
    const control = this.addForm.get(name);
    return !!control && control.invalid && control.touched;
  }

  fieldErrorMessage(name: string): string {
    const control = this.addForm.get(name);
    if (!control || !control.errors) {
      return '';
    }
    const server = control.errors['server'];
    if (server) {
      return String(server);
    }
    if (control.errors['required']) {
      return this.translate.instant('FIELD_REQUIRED');
    }
    return this.translate.instant('PLEASE_FILL_REQUIRED_FIELDS');
  }

  private readonly fieldLabelKeys: Record<string, string> = {
    markupName: 'NAME',
    corporate: 'CORPORATE',
    supplier: 'SUPPLIER',
    provider: 'SUPPLIER',
    city: 'CITY',
    country: 'COUNTRY',
    sector: 'SECTOR',
    amount: 'AMOUNT',
    tripType: 'TRIP_TYPE',
    fairClass: 'FAIR_CLASS',
    airline: 'AIRLINES',
    airlines: 'AIRLINES',
  };

  private blockingFieldLabels(currentForm: { form: { controls: Record<string, unknown>; get: (n: string) => unknown } }): string[] {
    const labels: string[] = [];
    const collect = (form: { controls: Record<string, unknown>; get: (n: string) => unknown }) => {
      Object.keys(form.controls).forEach((name) => {
        const control = form.get(name) as { invalid?: boolean } | null;
        if (control && control.invalid) {
          const key = this.fieldLabelKeys[name];
          const label = key ? this.translate.instant(key) : name;
          if (!labels.includes(label)) {
            labels.push(label);
          }
        }
      });
    };
    collect(this.addForm);
    collect(currentForm.form);
    return labels;
  }

  private applyFieldErrors(
    fieldErrors: Record<string, string>,
    currentForm: { form: { get: (n: string) => unknown } }
  ): void {
    Object.keys(fieldErrors).forEach((key) => {
      const message = fieldErrors[key];
      const shortName = key.split('.').pop() ?? key;
      const targets = [
        this.addForm.get(shortName) ?? this.addForm.get(key),
        currentForm.form.get(shortName) as { setErrors?: (e: unknown) => void; errors?: unknown } | null,
      ];
      targets.forEach((control) => {
        const setter = (control as { setErrors?: (e: unknown) => void } | null)?.setErrors;
        if (setter) {
          (control as { setErrors: (e: unknown) => void }).setErrors({ server: message });
        }
      });
    });
    this.addForm.markAllAsTouched();
  }

  private getCurrentFormRef():
    | FlightFormComponent
    | HotelFormComponent
    | CabFormComponent
    | TrainFormComponent
    | CruiseFormComponent
    | HolidaysFormComponent
    | InsuranceFormComponent
    | ExcursionFormComponent
    | VisaFormComponent
    | EsimFormComponent
    | undefined {
    const tab = this.editType();
    switch (tab) {
      case 'flight': return this.flightFormRef;
      case 'hotel': return this.hotelFormRef;
      case 'cab': return this.cabFormRef;
      case 'train': return this.trainFormRef;
      case 'cruise': return this.cruiseFormRef;
      case 'holidays': return this.holidaysFormRef;
      case 'insurance': return this.insuranceFormRef;
      case 'excursion': return this.excursionFormRef;
      case 'visa': return this.visaFormRef;
      case 'esim': return this.esimFormRef;
      default: return this.flightFormRef;
    }
  }
}
