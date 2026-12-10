import { Component, input, output, signal, computed, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { merge } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { DialogComponent } from 'src/app/feature/booking-trip/shared/ui/dialog/dialog.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import type {
  OfflineBookingType,
  OfflineImportResponse,
  OfflinePaymentMode,
  OfflineServiceType,
} from '../../services/models/offline-bookings.model';

const IMPORT_ACCEPT = '.csv,.txt,text/csv,text/plain';

export interface OfflineImportRequest {
  service: OfflineServiceType;
  corporateId: number;
  bookingType: OfflineBookingType;
  paymentMode: OfflinePaymentMode;
  file: File;
}

@Component({
  selector: 'app-upload-manual-booking-popup',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    DialogComponent,
    CustomBtnComponent,
    SelectInputComponent,
  ],
  templateUrl: './upload-manual-booking-popup.component.html',
  styleUrl: './upload-manual-booking-popup.component.css',
})
export class UploadManualBookingPopupComponent {
  private readonly fb = inject(FormBuilder);

  readonly open = input<boolean>(false);
  readonly corporateOptions = input<SelectOption[]>([]);
  readonly bookingTypeOptions = input<SelectOption[]>([]);
  readonly paymentModeOptions = input<SelectOption[]>([]);
  readonly serviceTypeOptions = input<SelectOption[]>([]);
  readonly importResult = input<OfflineImportResponse | null>(null);

  readonly closePopup = output<void>();
  readonly searchCorporate = output<string>();
  readonly downloadTemplate = output<OfflineServiceType>();
  readonly importFile = output<OfflineImportRequest>();

  readonly selectedFile = signal<File | null>(null);
  readonly isDragOver = signal(false);

  readonly importForm = this.fb.group({
    corporateId: [null as number | null, Validators.required],
    bookingType: ['business' as OfflineBookingType, Validators.required],
    paymentMode: ['wallet' as OfflinePaymentMode, Validators.required],
    serviceType: ['flight' as OfflineServiceType, Validators.required],
  });

  private readonly formValid = toSignal(
    merge(this.importForm.valueChanges, this.importForm.statusChanges).pipe(
      startWith(null),
      map(() => this.importForm.valid),
    ),
    { initialValue: this.importForm.valid },
  );

  readonly canUpload = computed(
    () => this.selectedFile() !== null && this.formValid(),
  );

  onClose(): void {
    this.selectedFile.set(null);
    this.importForm.reset({
      corporateId: null,
      bookingType: 'business',
      paymentMode: 'wallet',
      serviceType: 'flight',
    });
    this.closePopup.emit();
  }

  onDownloadTemplate(): void {
    const service = this.importForm.get('serviceType')?.value as OfflineServiceType;
    if (service) {
      this.downloadTemplate.emit(service);
    }
  }

  onCorporateSearch(term: string): void {
    this.searchCorporate.emit(term);
  }

  onFileSelected(event: Event): void {
    event.stopPropagation();
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file && this.isAcceptedFile(file)) {
      this.selectedFile.set(file);
    }
    input.value = '';
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file && this.isAcceptedFile(file)) {
      this.selectedFile.set(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(): void {
    this.isDragOver.set(false);
  }

  onUploadDocument(): void {
    const file = this.selectedFile();
    if (!file || this.importForm.invalid) {
      this.importForm.markAllAsTouched();
      return;
    }

    const value = this.importForm.getRawValue();
    this.importFile.emit({
      service: value.serviceType!,
      corporateId: value.corporateId!,
      bookingType: value.bookingType!,
      paymentMode: value.paymentMode!,
      file,
    });
    this.selectedFile.set(null);
  }

  clearFile(): void {
    this.selectedFile.set(null);
  }

  onRemoveFile(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.clearFile();
  }

  getFileName(): string {
    return this.selectedFile()?.name ?? '';
  }

  getFileSize(): string {
    const file = this.selectedFile();
    if (!file?.size) return '';
    const bytes = file.size;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private isAcceptedFile(file: File): boolean {
    const name = file.name.toLowerCase();
    if (name.endsWith('.csv') || name.endsWith('.txt')) {
      return true;
    }

    const type = file.type.toLowerCase();
    return type === 'text/csv' || type === 'text/plain' || type === 'application/csv';
  }

  get acceptTypes(): string {
    return IMPORT_ACCEPT;
  }
}
