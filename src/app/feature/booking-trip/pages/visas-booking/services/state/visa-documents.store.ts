import { Injectable, computed, signal } from '@angular/core';
import { VisaDocumentType } from '../models/visa-booking-request.model';

export const VISA_DOCUMENT_TYPES: VisaDocumentType[] = [
  'passport_details',
  'medical_report',
  'exit_reentry_permit',
  'bank_statement',
];

export type VisaDocumentsState = Record<VisaDocumentType, File | null>;

const INITIAL_DOCUMENTS: VisaDocumentsState = {
  passport_details: null,
  medical_report: null,
  exit_reentry_permit: null,
  bank_statement: null,
};

@Injectable({
  providedIn: 'root',
})
export class VisaDocumentsStore {
  readonly documents = signal<VisaDocumentsState>({ ...INITIAL_DOCUMENTS });

  readonly allUploaded = computed(() =>
    VISA_DOCUMENT_TYPES.every((type) => !!this.documents()[type]),
  );

  readonly missingTypes = computed(() =>
    VISA_DOCUMENT_TYPES.filter((type) => !this.documents()[type]),
  );

  setDocument(type: VisaDocumentType, file: File | null): void {
    this.documents.update((current) => ({ ...current, [type]: file }));
  }

  getDocument(type: VisaDocumentType): File | null {
    return this.documents()[type];
  }

  reset(): void {
    this.documents.set({ ...INITIAL_DOCUMENTS });
  }
}
