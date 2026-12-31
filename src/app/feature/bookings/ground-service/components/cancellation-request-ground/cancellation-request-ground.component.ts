import {
  Component,
  computed,
  input,
  model,
  output,
  signal,
  inject,
} from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { DrawerComponent } from 'src/app/feature/booking-trip/shared/ui/drawer/drawer.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from 'src/app/shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import type { GroundServiceActions } from '../../services/model/ground-service-details.model';

@Component({
  selector: 'app-cancellation-request-ground',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    DrawerComponent,
    InputTextComponent,
    TextareaInputComponent,
    SelectInputComponent,
    CheckboxInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './cancellation-request-ground.component.html',
  styleUrl: './cancellation-request-ground.component.css',
})
export class CancellationRequestGroundComponent {
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);

  readonly open = model.required<boolean>();
  readonly data = input.required<unknown>();
  readonly headerTitle = input<string>('GROUND_SERVICE.CANCELLATION_REQUEST');
  readonly headerSubtitle = input<string>(
    'GROUND_SERVICE.CANCELLATION_REQUEST_SUBTITLE'
  );

  readonly cancelClick = output<void>();
  readonly closeRequested = output<void>();
  readonly sendRequestClick = output<Record<string, unknown>>();

  readonly canSetCancellationFees = computed(
    () => (this.data() as { actions?: Partial<GroundServiceActions> } | null)?.actions?.canSetCancellationFees === true,
  );

  readonly selectedPassengerIds = signal<Set<string | number>>(new Set());
  readonly selectedSectorIds = signal<Set<string>>(new Set());

  get cancellationTableRows(): { date: string; charge: string }[] {
    const d = this.data() as { cancellationSchedule?: { date: string; charge: string }[] } | undefined;
    return d?.cancellationSchedule?.length
      ? d.cancellationSchedule
      : [{ date: '14/05/2025', charge: 'SAR 271' }];
  }

  readonly form: FormGroup = this.fb.group({
    remark: [''],
    supplierFee: [''],
    markUp: [''],
    cancellationServiceFee: [''],
    importantOption: ['proceed_anyway'],
    tmcRemarks: ['Cancelling trip'],
  });

  get importantOptions() {
    return [
      {
        value: 'proceed_anyway',
        label: this.translate.instant('GROUND_SERVICE.PROCEED_WITH_REQUEST'),
      },
      {
        value: 'cancel_request',
        label: this.translate.instant('GROUND_SERVICE.CANCEL_REQUEST'),
      },
    ];
  }

  onClose(): void {
    this.closeRequested.emit();
  }

  handlePassengerRowClick(id: string | number, event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target?.closest?.('app-checkbox-input')) return;
    this.togglePassenger(id);
  }

  handleSectorRowClick(id: string, event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target?.closest?.('app-checkbox-input')) return;
    this.toggleSector(id);
  }

  togglePassenger(id: string | number): void {
    this.selectedPassengerIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  isPassengerSelected(id: string | number): boolean {
    return this.selectedPassengerIds().has(id);
  }

  toggleSector(id: string): void {
    this.selectedSectorIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  isSectorSelected(id: string): boolean {
    return this.selectedSectorIds().has(id);
  }

  onSendRequest(): void {
    const v = this.form.value;
    this.sendRequestClick.emit({
      selectedPassengerIds: Array.from(this.selectedPassengerIds()),
      selectedSectorIds: Array.from(this.selectedSectorIds()),
      remark: v.remark ?? '',
      supplierFee: v.supplierFee ?? '',
      markUp: v.markUp ?? '',
      cancellationServiceFee: v.cancellationServiceFee ?? '',
      importantOption: v.importantOption ?? 'proceed_anyway',
      tmcRemarks: v.tmcRemarks ?? '',
    });
    this.open.set(false);
  }
}
