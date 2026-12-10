import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  computed,
  signal,
  inject,
  viewChildren,
  DestroyRef,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, catchError, of, switchMap, map, Observable } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TravelerDetailsFormComponent } from '../traveler-details-form/traveler-details-form.component';
import type { TravelerFormValue } from '../traveler-details-form/traveler-details-form.types';
import {
  TravelerFormItem,
  TravelerDetailsItem,
  mapApiTravelerToFormItem,
  mapApiTravelersResponseToFormItems,
  isTravelerDetailsResponseOk,
} from '../../../pages/hotel-booking/services/models/hotel-travelers-details.model';
import {
  TravelerPersonalDetailsService,
  UpdatePersonalDetailsRequest,
} from '../../services/traveler-personal-details.service';
import { FlightsOptionsService } from '../../../pages/flight-bookings/services/api/flights-options.service';
import { TravelersService } from '../../../pages/hotel-booking/services/api/travelers.service';
import { Traveler } from '../../../pages/hotel-booking/services/models/hotel-search.models';
import {
  SelectInputComponent,
  SelectOption,
} from 'src/app/shared/components/inputs/select-input/select-input.component';
import { ConfirmCardComponent } from 'src/app/shared/components/cards/confirm-card/confirm-card.component';

@Component({
  selector: 'app-travelar-details',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    TravelerDetailsFormComponent,
    SelectInputComponent,
    ConfirmCardComponent,
  ],
  templateUrl: './travelar-details.component.html',
  styleUrl: './travelar-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TravelarDetailsComponent {
  // ── Inputs ──────────────────────────────────────────────────────────────────
  readonly travelersDetails  = input<TravelerFormItem[]>();
  readonly availableTravelers = input<Traveler[]>([]);
  readonly loading            = input<boolean>(false);
  readonly error              = input<string | null>(null);
  readonly readOnly           = input<boolean>(false);
  readonly apiMode            = input<boolean>(false);
  readonly passenger          = input<boolean>(false);
  readonly headerTitle        = input<string>('TRAVELER_DETAILSS.HEADER');
  readonly headerSubtitle     = input<string>('TRAVELER_DETAILSS.SUB');
  readonly addButtonKey       = input<string>('TRAVELER_DETAILSS.ADD_BUTTON');
  readonly travelerLabelKey   = input<string>('TRAVELER_DETAILSS.TRAVELER_N');
  readonly autoEditOnLoad     = input<boolean>(false);

  // ── Outputs ─────────────────────────────────────────────────────────────────
  readonly travelersDetailsChange = output<TravelerFormItem[]>();
  readonly travelerDelete         = output<number>();

  // ── Services ─────────────────────────────────────────────────────────────────
  private readonly personalDetailsService = inject(TravelerPersonalDetailsService);
  private readonly flightsOptionsService = inject(FlightsOptionsService);
  private readonly travelersService = inject(TravelersService);
  private readonly toastr                 = inject(ToastrService);
  private readonly translate              = inject(TranslateService);
  private readonly destroyRef             = inject(DestroyRef);

  // ── Derived state ────────────────────────────────────────────────────────────
  private readonly fetchedTravelers = signal<TravelerFormItem[] | null>(null);
  private detailsRequestKey: string | null = null;

  readonly travelers = computed(() => this.fetchedTravelers() ?? this.travelersDetails() ?? []);

  readonly isParentMode = computed(() => Array.isArray(this.travelersDetails()));

  readonly canEdit = computed(() => !this.readOnly());

  readonly travelerOptions = computed<SelectOption[]>(() =>
    this.availableTravelers().map((t) => ({
      value: t.id,
      label: t.displayName || t.name || t.email,
    })),
  );

  readonly selectedTravelerIds = computed(() => this.travelers().map((t) => t.id));

  readonly isEmptyState = computed(() => this.travelers().length === 0);

  // ── UI state ──────────────────────────────────────────────────────────────────
  readonly expandedTravelerIndex = signal<number | null>(null);
  readonly isTravelerPickerOpen  = signal<boolean>(false);

  // ── Edit-mode state ───────────────────────────────────────────────────────────
  private readonly travelerForms = viewChildren(TravelerDetailsFormComponent);

  /** Indices of rows currently in edit mode. */
  readonly editingIndices = signal<ReadonlySet<number>>(new Set<number>());

  /** Index of the row whose save request is in flight (null = idle). */
  readonly savingIndex = signal<number | null>(null);

  /** True when at least one row is being edited — drives overflow style. */
  readonly hasEditingRow = computed(() => this.editingIndices().size > 0);

  /** Per-row snapshots for cancel restore. */
  private readonly rowSnapshots = new Map<number, TravelerFormItem>();

  /** Index of the traveler row awaiting delete confirmation (null = no pending delete). */
  readonly pendingDeleteIndex = signal<number | null>(null);

  private autoEditApplied = false;

  constructor() {
    effect(() => {
      if (!this.autoEditOnLoad() || this.autoEditApplied || this.readOnly()) {
        return;
      }
      const list = this.travelers();
      if (list.length === 0) {
        return;
      }
      setTimeout(() => {
        if (this.autoEditApplied || this.readOnly()) {
          return;
        }
        this.enterRowEdit(0);
        this.autoEditApplied = true;
      }, 200);
    });
    effect(() => {
      const items = this.travelersDetails() ?? [];
      const ids = items
        .filter((t) => t.id > 0)
        .map((t) => ({
          type: (t.type ?? 'user') as 'user' | 'family_member',
          id: t.id,
        }));

      if (!ids.length) {
        this.fetchedTravelers.set(null);
        this.detailsRequestKey = null;
        return;
      }

      const needsFetch = items.some((t) => t.id > 0 && !this.isTravelerProfileComplete(t));
      if (!needsFetch) {
        this.fetchedTravelers.set(null);
        this.detailsRequestKey = null;
        return;
      }

      const requestKey = ids.map((i) => `${i.type}:${i.id}`).sort().join('|');
      if (requestKey === this.detailsRequestKey) {
        return;
      }
      this.detailsRequestKey = requestKey;

      this.fetchTravelersDetailsFromApi(items).pipe(
        takeUntilDestroyed(this.destroyRef),
      ).subscribe((refreshed) => {
        this.fetchedTravelers.set(refreshed);
      });
    });
  }

  private fetchTravelersDetailsFromApi(items: TravelerFormItem[]): Observable<TravelerFormItem[]> {
    const ids = items
      .filter((t) => t.id > 0)
      .map((t) => ({
        type: (t.type ?? 'user') as 'user' | 'family_member',
        id: t.id,
      }));

    if (!ids.length) {
      return of(items);
    }

    const hotelPayload = {
      traveler_ids: ids.map((i) => ({ type: i.type, id: i.id })),
    };

    return this.flightsOptionsService.getTravelersDetails(ids).pipe(
      switchMap((res) =>
        isTravelerDetailsResponseOk(res)
          ? of(res)
          : this.travelersService.getTravelersDetails(hotelPayload),
      ),
      catchError(() => this.travelersService.getTravelersDetails(hotelPayload)),
      map((res) => {
        if (!isTravelerDetailsResponseOk(res)) {
          return items;
        }
        const mapped = mapApiTravelersResponseToFormItems(res);
        const byId = new Map(mapped.map((m) => [m.id, m]));
        return items.map((item) => (item.id > 0 ? (byId.get(item.id) ?? item) : item));
      }),
    );
  }

  private isTravelerProfileComplete(item: TravelerFormItem): boolean {
    return !!(
      item.document_number &&
      item.document_issuing_country &&
      item.document_expiration_date &&
      item.document_issue_date &&
      item.mobile_number
    );
  }

  // ── Accordion ─────────────────────────────────────────────────────────────────
  isTravelerExpanded(index: number): boolean {
    return this.expandedTravelerIndex() === index;
  }

  toggleTraveler(index: number): void {
    const next = this.expandedTravelerIndex() === index ? null : index;
    this.expandedTravelerIndex.set(next);
  }

  getTravelerLabel(index: number | string): string {
    const key = this.travelerLabelKey();
    const isTranslationKey = key.includes('.') || key.includes('_');
    return isTranslationKey
      ? this.translate.instant(key, { number: index })
      : `${key} ${index}`;
  }

  getTravelerDisplayName(
    traveler: TravelerFormItem | null | undefined,
    index: number | string,
  ): string {
    const fullName = [traveler?.first_name, traveler?.middle_name, traveler?.last_name]
      .map((part) => String(part ?? '').trim())
      .filter(Boolean)
      .join(' ');
    if (fullName) return fullName;
    if (traveler?.email?.trim()) return traveler.email.trim();
    return this.getTravelerLabel(index);
  }

  // ── Traveler picker ───────────────────────────────────────────────────────────
  openTravelerPicker(): void {
    if (this.readOnly() || !this.isParentMode() || !this.travelerOptions().length) return;
    this.isTravelerPickerOpen.set(true);
  }

  closeTravelerPicker(): void {
    this.isTravelerPickerOpen.set(false);
  }

  onTravelerSelectionChange(value: SelectOption['value'] | SelectOption['value'][]): void {
    if (this.readOnly()) return;

    const selectedIds = (Array.isArray(value) ? value : value ? [value] : []).map(String);
    const currentDetails = this.travelers();
    const available      = this.availableTravelers();

    const currentIdSet  = new Set(currentDetails.map((t) => String(t.id)));
    const selectedIdSet = new Set(selectedIds);
    const availableIdSet = new Set(available.map((t) => String(t.id)));

    const withNewlyAdded = [...currentDetails];
    for (const idStr of selectedIds) {
      if (currentIdSet.has(idStr)) continue;
      const found = available.find((t) => String(t.id) === idStr);
      if (!found) continue;
      const detailsItem: TravelerDetailsItem = {
        id:                  Number(found.id),
        type:                (found.type as 'user' | 'family_member') || 'user',
        name:                found.name,
        email:               found.email,
        has_complete_profile: found.has_complete_profile,
        data:                (found.data as TravelerDetailsItem['data']) || {},
      };
      withNewlyAdded.push(mapApiTravelerToFormItem(detailsItem));
    }

    const finalDetails = withNewlyAdded.filter((t) => {
      const id = String(t.id);
      return availableIdSet.has(id) ? selectedIdSet.has(id) : true;
    });

    this.travelersDetailsChange.emit(finalDetails);
  }

  // ── Add / Delete ──────────────────────────────────────────────────────────────
  addTraveler(): void {
    const blank: TravelerFormItem = {
      id: 0, title: '', first_name: '', middle_name: '', last_name: '',
      document_type: 'passport', document_number: '', document_issuing_country: '',
      document_expiration_date: '', document_issue_date: '', date_of_birth: '',
      nationality: '', country_of_residence: '', mobile_number: '', email: '',
    };
    this.travelersDetailsChange.emit([...this.travelers(), blank]);
  }

  /** Opens the inline confirm prompt for the given row. */
  requestDeleteAt(index: number): void {
    this.pendingDeleteIndex.set(index);
  }

  /** Called when the user confirms deletion in the inline prompt. */
  confirmDeleteAt(index: number): void {
    this.pendingDeleteIndex.set(null);
    const current = this.travelers();
    const removed = current[index];
    if (!removed) return;
    this.travelerDelete.emit(removed.id);
    this.travelersDetailsChange.emit(current.filter((_, i) => i !== index));
    this.expandedTravelerIndex.set(null);
  }

  /** Cancels a pending delete without removing anything. */
  cancelDelete(): void {
    this.pendingDeleteIndex.set(null);
  }

  deleteTravelerAt(index: number): void {
    const current = this.travelers();
    const removed = current[index];
    if (!removed) return;
    this.travelerDelete.emit(removed.id);
    this.travelersDetailsChange.emit(current.filter((_, i) => i !== index));
    this.expandedTravelerIndex.set(null);
  }

  // ── Row edit ──────────────────────────────────────────────────────────────────
  isRowEditing(index: number): boolean {
    return this.editingIndices().has(index);
  }

  isRowSaving(index: number): boolean {
    return this.savingIndex() === index;
  }

  enterRowEdit(index: number): void {
    if (this.readOnly() || this.isRowEditing(index)) return;
    const item = this.travelers()[index];
    if (item) this.rowSnapshots.set(index, { ...item });
    this.addEditingIndex(index);
    this.expandedTravelerIndex.set(index);
  }

  saveRowEdit(index: number): void {
    if (this.savingIndex() !== null) return;
    const form = this.travelerForms()[index];
    if (!form) return;

    if (!form.isFormValid()) {
      form.markAllFieldsAsTouched();
      this.toastr.error(this.translate.instant('TRAVELER_DETAILSS.UPDATE_INVALID'));
      return;
    }

    const details     = this.travelers();
    const updatedItem = this.mapFormValueToItem(form.getFormData(), details[index]);

    const onSuccess = (refreshedItems: TravelerFormItem[]): void => {
      const ids = refreshedItems
        .filter((t) => t.id > 0)
        .map((t) => ({ type: (t.type ?? 'user') as string, id: t.id }));
      this.detailsRequestKey = ids.map((i) => `${i.type}:${i.id}`).sort().join('|');
      this.fetchedTravelers.set(refreshedItems);
      this.travelersDetailsChange.emit(refreshedItems);
      form.travelerForm.markAsPristine();
      this.removeEditingIndex(index);
      this.toastr.success(this.translate.instant('TRAVELER_DETAILSS.UPDATE_SUCCESS'));
    };

    if (!(updatedItem.id > 0)) {
      onSuccess(details.map((item, i) => (i === index ? updatedItem : item)));
      return;
    }

    const optimisticItems = details.map((item, i) => (i === index ? updatedItem : item));

    this.savingIndex.set(index);
    this.personalDetailsService
      .updatePersonalDetails(updatedItem.id, this.toPersonalDetailsPayload(updatedItem))
      .pipe(
        switchMap(() => {
          this.detailsRequestKey = null;
          return this.fetchTravelersDetailsFromApi(optimisticItems);
        }),
        finalize(() => this.savingIndex.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next:  onSuccess,
        error: () => this.toastr.error(this.translate.instant('TRAVELER_DETAILSS.UPDATE_FAILED')),
      });
  }

  cancelRowEdit(index: number): void {
    if (!this.isRowEditing(index)) return;
    const form     = this.travelerForms()[index];
    const snapshot = this.rowSnapshots.get(index);
    if (form && snapshot) {
      form.travelerForm.patchValue(this.toFormValue(snapshot));
      form.travelerForm.markAsPristine();
    }
    this.removeEditingIndex(index);
  }

  // ── Private helpers ───────────────────────────────────────────────────────────
  private addEditingIndex(index: number): void {
    this.editingIndices.set(new Set([...this.editingIndices(), index]));
  }

  private removeEditingIndex(index: number): void {
    this.rowSnapshots.delete(index);
    const next = new Set(this.editingIndices());
    next.delete(index);
    this.editingIndices.set(next);
  }

  private toPersonalDetailsPayload(item: TravelerFormItem): UpdatePersonalDetailsRequest {
    return {
      title:                     item.title,
      first_name:                item.first_name,
      middle_name:               item.middle_name,
      last_name:                 item.last_name,
      passport_number:           item.document_number,
      passport_issuing_country:  item.document_issuing_country,
      date_of_expiration:        this.toIsoDate(item.document_expiration_date),
      date_of_issue:             this.toIsoDate(item.document_issue_date),
      date_of_birth:             this.toIsoDate(item.date_of_birth),
      nationality:               item.nationality,
      country_of_residence:      item.country_of_residence,
      mobile_number:             item.mobile_number,
      email_address:             item.email,
    };
  }

  private mapFormValueToItem(value: TravelerFormValue, original?: TravelerFormItem): TravelerFormItem {
    return {
      id:                        original?.id ?? 0,
      type:                      original?.type,
      title:                     value.title,
      first_name:                value.firstName,
      middle_name:               value.middleName,
      last_name:                 value.lastName,
      document_type:             value.documentType,
      document_number:           value.passportNumber,
      document_issuing_country:  value.passportIssuingCountry,
      document_expiration_date:  value.expirationDate,
      document_issue_date:       value.issueDate,
      date_of_birth:             value.dateOfBirth,
      nationality:               value.nationality,
      country_of_residence:      value.countryOfResidence,
      mobile_number:             value.mobileNumber,
      email:                     value.email,
    };
  }

  private toFormValue(item: TravelerFormItem): TravelerFormValue {
    return {
      documentType:           item.document_type,
      title:                  item.title,
      firstName:              item.first_name,
      middleName:             item.middle_name,
      lastName:               item.last_name,
      passportNumber:         item.document_number,
      passportIssuingCountry: item.document_issuing_country,
      expirationDate:         item.document_expiration_date,
      issueDate:              item.document_issue_date,
      dateOfBirth:            item.date_of_birth,
      nationality:            item.nationality,
      countryOfResidence:     item.country_of_residence,
      mobileNumber:           item.mobile_number,
      email:                  item.email,
      confirmDetails:         true,
    };
  }

  /** Normalizes a date value to "YYYY-MM-DD". Handles Date objects and strings. */
  private toIsoDate(value: unknown): string {
    if (!value) return '';
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
      return value.trim();
    }
    const date = value instanceof Date ? value : new Date(value as string);
    if (isNaN(date.getTime())) return typeof value === 'string' ? value.trim() : '';
    const y  = date.getFullYear();
    const m  = String(date.getMonth() + 1).padStart(2, '0');
    const d  = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
